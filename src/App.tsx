import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, BookOpen, KeyRound, Loader2, RotateCcw, ShieldCheck, Sparkles, Upload } from 'lucide-react';
import { PRESET_COURSES } from './data/presets';
import {
  AIConfig,
  ChatMessage,
  ConceptNode,
  Course,
  CourseAccent,
  CourseSection,
  MasteryLevel,
  PrerequisiteNode,
  QuizQuestion,
  SectionBlock,
  ToastItem,
  TutorMode,
  WorkbenchTab,
} from './types';
import {
  clearDismissedPresetIds,
  exportBackupJson,
  importBackupJson,
  loadActiveCourseId,
  loadAIConfig,
  loadChatHistory,
  loadCourses,
  loadDismissedPresetIds,
  loadExamDate,
  loadTutorMode,
  saveActiveCourseId,
  saveAIConfig,
  saveChatHistory,
  saveCourses,
  saveDismissedPresetIds,
  saveExamDate,
  saveTutorMode,
} from './services/storage';
import {
  calculateCourseAnalytics,
  rateFlashcard,
  recomputeConceptMastery,
} from './services/sm2';
import { extractTextFromFile } from './services/fileParser';
import {
  AI_PROVIDER_PRESETS,
  askTutor,
  createFlashcardFromMistake,
  createFlashcardFromQA,
  digDeeperPrerequisite,
  enrichCourseWithAI,
  expandConceptPrerequisites,
  explainQuizQuestionWithAI,
  fetchUpstreamModels,
  generateMoreFlashcards,
  generateMoreQuizzes,
  isOnlineAIReady,
  testAIConnection,
  verifyAndFixQuizQuestion,
} from './services/aiService';

import { Navbar } from './components/Navbar';
import { WorkbenchTabs } from './components/WorkbenchTabs';
import { CourseOverview } from './components/CourseOverview';
import { CourseReader } from './components/CourseReader';
import { PrerequisiteTree } from './components/PrerequisiteTree';
import { TutorPanel } from './components/TutorPanel';
import { QuizPanel } from './components/QuizPanel';
import { FlashcardDeck } from './components/FlashcardDeck';
import { ImportModal } from './components/ImportModal';
import { CourseOrganizerModal } from './components/CourseOrganizerModal';
import { AISettingsModal, ProviderPresetOption } from './components/AISettingsModal';
import { QuickTourModal } from './components/QuickTourModal';
import { ToastContainer } from './components/ToastContainer';
import { inferAccentFromHex, normalizeHexColor } from './components/theme';
import {
  getExistingGroups,
  getGroupColorMap,
  normalizeGroupName,
} from './services/courseGroups';

function togglePrereqNode(nodes: PrerequisiteNode[], targetId: string): PrerequisiteNode[] {
  return nodes.map((node) => {
    if (node.id === targetId) {
      return { ...node, understood: !node.understood };
    }
    if (node.prerequisites && node.prerequisites.length > 0) {
      return { ...node, prerequisites: togglePrereqNode(node.prerequisites, targetId) };
    }
    return node;
  });
}

function appendPrereqChild(
  nodes: PrerequisiteNode[],
  parentId: string,
  child: PrerequisiteNode
): PrerequisiteNode[] {
  return nodes.map((node) => {
    if (node.id === parentId) {
      return {
        ...node,
        prerequisites: [...(node.prerequisites ?? []), child],
      };
    }
    if (node.prerequisites && node.prerequisites.length > 0) {
      return { ...node, prerequisites: appendPrereqChild(node.prerequisites, parentId, child) };
    }
    return node;
  });
}

function nextMastery(current: MasteryLevel): MasteryLevel {
  if (current === 'weak') return 'learning';
  if (current === 'learning') return 'mastered';
  return 'weak';
}

export default function App() {
  const [courses, setCourses] = useState<Course[]>(() => loadCourses(PRESET_COURSES));
  const [activeCourseId, setActiveCourseId] = useState<string>(() => {
    const savedId = loadActiveCourseId();
    if (savedId && courses.some((c) => c.id === savedId)) return savedId;
    return courses[0]?.id ?? PRESET_COURSES[0].id;
  });
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('overview');
  const [activeSectionId, setActiveSectionId] = useState<string>('');
  const [highlightedSectionId, setHighlightedSectionId] = useState<string | null>(null);
  const [activeConceptId, setActiveConceptId] = useState<string>('');
  const [quizFocusConceptId, setQuizFocusConceptId] = useState<string | null>(null);
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [generatingQuizByCourse, setGeneratingQuizByCourse] = useState<
    Record<string, { generated: number; target: number }>
  >({});
  const [latestNewBatchByCourse, setLatestNewBatchByCourse] = useState<
    Record<string, { startNum: number; endNum: number; ids: string[] }>
  >({});
  const [pendingNewQuizByCourse, setPendingNewQuizByCourse] = useState<
    Record<string, { count: number; firstQuizId: string; startNum: number; endNum: number }>
  >({});
  const [explainingQuizById, setExplainingQuizById] = useState<
    Record<string, { loading: boolean; streamingText: string; error?: string }>
  >({});
  const [verifyingQuizById, setVerifyingQuizById] = useState<Record<string, boolean>>({});

  const [tutorMode, setTutorMode] = useState<TutorMode>(() => loadTutorMode());
  const [examDate, setExamDate] = useState<string>(() => loadExamDate());
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isTutorGenerating, setIsTutorGenerating] = useState(false);

  const [aiConfig, setAIConfig] = useState<AIConfig>(() => loadAIConfig());
  // Default to clean single-column focus mode; slide out original slides on demand or citation click!
  const [showReader, setShowReader] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importDefaults, setImportDefaults] = useState<{ group?: string; color?: string } | null>(
    null
  );
  const [organizerOpen, setOrganizerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [isReEnriching, setIsReEnriching] = useState(false);
  const [reEnrichStage, setReEnrichStage] = useState('');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const highlightTimerRef = useRef<number | null>(null);
  const activeTabRef = useRef<WorkbenchTab>(activeTab);
  const activeCourseIdRef = useRef<string>(activeCourseId);
  const quizReadingExplainRef = useRef(false);
  const generatingQuizLockRef = useRef<Record<string, boolean>>({});
  const explainingQuizLockRef = useRef<Record<string, boolean>>({});

  activeTabRef.current = activeTab;
  activeCourseIdRef.current = activeCourseId;

  const activeCourse = useMemo(
    () => courses.find((c) => c.id === activeCourseId) || courses[0],
    [courses, activeCourseId]
  );

  const analytics = useMemo(
    () => (activeCourse ? calculateCourseAnalytics(activeCourse) : null),
    [activeCourse]
  );

  const existingGroups = useMemo(() => getExistingGroups(courses), [courses]);
  const userExistingGroups = useMemo(
    () =>
      existingGroups.filter((groupName) => {
        const members = courses.filter((c) => normalizeGroupName(c.group) === groupName);
        return members.some((c) => !c.isPreset);
      }),
    [courses, existingGroups]
  );
  const groupColors = useMemo(() => getGroupColorMap(courses), [courses]);
  const hasMissingPresets = useMemo(
    () => PRESET_COURSES.some((preset) => !courses.some((c) => c.id === preset.id)),
    [courses]
  );

  const onlineReady = useMemo(() => isOnlineAIReady(aiConfig), [aiConfig]);

  const providerOptions: ProviderPresetOption[] = useMemo(() => {
    const meta: Record<
      string,
      {
        badge: string;
        keyUrl?: string;
        keyGuide: string;
        modelChoices?: string[];
        freeModelChoices?: boolean;
        modelChoicesLabel?: string;
      }
    > = {
      zhipu: {
        badge: '推荐免费',
        keyUrl: 'https://bigmodel.cn/usercenter/proj-mgmt/apikeys',
        keyGuide: '登录智谱 BigModel 后进入「API Keys」新建并复制粘贴到下方即可（内置 4 个免费节点遇拥堵自动切换）。',
        modelChoices: ['glm-4-flash-250414', 'glm-4-flash', 'glm-4.5-flash', 'glm-4.7-flash'],
        freeModelChoices: true,
        modelChoicesLabel: '内置免费模型（0 元免 Token，遇拥堵自动切换）',
      },
      deepseek: {
        badge: '超低价',
        keyUrl: 'https://platform.deepseek.com/api_keys',
        keyGuide: '登录 DeepSeek 开放平台后点击「创建 API key」复制粘贴到下方即可。',
        modelChoices: ['deepseek-chat', 'deepseek-reasoner'],
        freeModelChoices: false,
        modelChoicesLabel: '常用推荐模型（按平台 Token 计费）',
      },
      qwen: {
        badge: '国内直连',
        keyUrl: 'https://bailian.console.aliyun.com/',
        keyGuide: '登录阿里云百炼控制台，在右上角「API-KEY」中创建并复制密钥。',
        modelChoices: ['qwen-plus', 'qwen-turbo'],
        freeModelChoices: false,
        modelChoicesLabel: '常用推荐模型（按平台 Token 计费）',
      },
      siliconflow: {
        badge: '开源免费',
        keyUrl: 'https://cloud.siliconflow.cn/account/ak',
        keyGuide: '登录后进入「API 密钥」新建并复制，多款开源模型可免费使用。',
        modelChoices: ['Qwen/Qwen2.5-7B-Instruct', 'THUDM/glm-4-9b-chat'],
        freeModelChoices: true,
        modelChoicesLabel: '内置免费开源模型（0 元免 Token）',
      },
      custom: {
        badge: '灵活扩展',
        keyGuide: '填写任意兼容 OpenAI /chat/completions 协议的服务地址、模型名与密钥。',
      },
    };
    return AI_PROVIDER_PRESETS.map((p) => ({
      id: p.id,
      name: p.label,
      badge: meta[p.id]?.badge ?? '在线模型',
      baseUrl: p.baseUrl,
      defaultModel: p.model,
      modelChoices: meta[p.id]?.modelChoices,
      freeModelChoices: meta[p.id]?.freeModelChoices,
      modelChoicesLabel: meta[p.id]?.modelChoicesLabel,
      hint: p.description,
      keyUrl: meta[p.id]?.keyUrl,
      keyGuide: meta[p.id]?.keyGuide,
    }));
  }, []);

  const pushToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(
      () => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      },
      type === 'warning' ? 6500 : 3000
    );
  }, []);

  useEffect(() => {
    saveCourses(courses);
  }, [courses]);

  useEffect(() => {
    if (activeCourseId) saveActiveCourseId(activeCourseId);
  }, [activeCourseId]);

  useEffect(() => {
    saveTutorMode(tutorMode);
  }, [tutorMode]);

  useEffect(() => {
    saveExamDate(examDate);
  }, [examDate]);

  useEffect(() => {
    if (!activeCourse) return;
    setActiveSectionId(activeCourse.sections[0]?.id ?? '');
    const firstWeak =
      activeCourse.concepts.find((c) => c.mastery === 'weak') || activeCourse.concepts[0];
    setActiveConceptId(firstWeak?.id ?? '');
    setQuizFocusConceptId(null);
    setActiveQuizId(null);
    setChatMessages(loadChatHistory(activeCourse.id));
  }, [activeCourse?.id]);

  useEffect(() => {
    if (!activeCourse || isTutorGenerating) return;
    saveChatHistory(activeCourse.id, chatMessages);
  }, [chatMessages, activeCourse?.id, isTutorGenerating]);

  const updateActiveCourse = useCallback(
    (updater: (course: Course) => Course) => {
      if (!activeCourse) return;
      setCourses((prev) =>
        prev.map((course) => (course.id === activeCourse.id ? updater(course) : course))
      );
    },
    [activeCourse?.id]
  );

  const triggerSectionHighlight = useCallback((sectionId: string) => {
    setActiveSectionId(sectionId);
    setShowReader(true);
    setHighlightedSectionId(sectionId);
    if (highlightTimerRef.current) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedSectionId(null);
    }, 1800);
  }, []);

  const handleSendMessage = useCallback(
    async (question: string, overrideSectionId?: string) => {
      if (!activeCourse || isTutorGenerating) return;
      const sectionContextId = overrideSectionId || activeSectionId;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: question,
        mode: tutorMode,
        timestamp: Date.now(),
      };
      const assistantId = `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const placeholderMsg: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        mode: tutorMode,
        timestamp: Date.now(),
      };

      const nextHistory = [...chatMessages, userMsg];
      setChatMessages([...nextHistory, placeholderMsg]);
      setIsTutorGenerating(true);

      try {
        const res = await askTutor({
          course: activeCourse,
          question,
          mode: tutorMode,
          activeSectionId: sectionContextId,
          history: nextHistory,
          config: aiConfig,
          onChunk: (accumulated) => {
            setChatMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m))
            );
          },
        });

        setChatMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: res.content,
                  citedSectionId: res.citedSectionId,
                  citedSectionTitle: res.citedSectionTitle,
                  relatedConceptId: res.relatedConceptId,
                  suggestedFollowUps: res.suggestedFollowUps,
                  isFallbackNotice: res.isFallbackNotice,
                }
              : m
          )
        );
      } catch {
        setChatMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: '刚刚网络开小差了，请再点一次发送或切回离线模式试试。' }
              : m
          )
        );
      } finally {
        setIsTutorGenerating(false);
      }
    },
    [activeCourse, isTutorGenerating, activeSectionId, tutorMode, chatMessages, aiConfig]
  );

  const handleNavigate = useCallback(
    (
      tab: WorkbenchTab,
      opts?: { conceptId?: string; sectionId?: string; prompt?: string }
    ) => {
      if (tab !== activeTabRef.current) {
        setShowReader(false);
      }
      setActiveTab(tab);
      if (opts?.sectionId) {
        setActiveSectionId(opts.sectionId);
      }
      if (opts?.conceptId) {
        setActiveConceptId(opts.conceptId);
        if (tab === 'quiz') {
          setQuizFocusConceptId(opts.conceptId);
        }
      }
      if (tab === 'tutor' && opts?.prompt) {
        window.setTimeout(() => {
          void handleSendMessage(opts.prompt!, opts.sectionId);
        }, 60);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [handleSendMessage]
  );

  const handleToggleMastery = (conceptId: string) => {
    updateActiveCourse((course) => ({
      ...course,
      concepts: course.concepts.map((c) =>
        c.id === conceptId ? { ...c, mastery: nextMastery(c.mastery) } : c
      ),
    }));
    pushToast('已更新考点掌握状态', 'info');
  };

  const handleMarkConceptMastered = (conceptId: string) => {
    updateActiveCourse((course) => ({
      ...course,
      concepts: course.concepts.map((c) =>
        c.id === conceptId
          ? { ...c, mastery: c.mastery === 'mastered' ? 'learning' : 'mastered' }
          : c
      ),
    }));
    pushToast('已同步本考点掌握进度 🎉');
  };

  const handleTogglePrereqUnderstood = (conceptId: string, prereqId: string) => {
    updateActiveCourse((course) => {
      const updated: Course = {
        ...course,
        concepts: course.concepts.map((c) =>
          c.id === conceptId
            ? { ...c, prerequisites: togglePrereqNode(c.prerequisites, prereqId) }
            : c
        ),
      };
      const newMastery = recomputeConceptMastery(updated, conceptId);
      return {
        ...updated,
        concepts: updated.concepts.map((c) =>
          c.id === conceptId ? { ...c, mastery: newMastery } : c
        ),
      };
    });
    pushToast('打通一块前置基石，通关进度已更新 ✨');
  };

  const handleDigDeeper = async (concept: ConceptNode, targetNode: PrerequisiteNode) => {
    const newChild = await digDeeperPrerequisite({
      course: activeCourse,
      concept,
      targetNode,
      config: aiConfig,
    });
    updateActiveCourse((course) => ({
      ...course,
      concepts: course.concepts.map((c) =>
        c.id === concept.id
          ? { ...c, prerequisites: appendPrereqChild(c.prerequisites, targetNode.id, newChild) }
          : c
      ),
    }));
    pushToast(`已拆解更底层概念：「${newChild.title}」`);
  };

  const handleExpandConcept = async (concept: ConceptNode) => {
    if (!onlineReady) {
      pushToast('请先在右上角配置在线 AI 模型后再深度扩写考点详解', 'warning');
      setSettingsOpen(true);
      return;
    }
    const res = await expandConceptPrerequisites({
      course: activeCourse,
      concept,
      config: aiConfig,
    });
    if (res.concept) {
      updateActiveCourse((course) => ({
        ...course,
        concepts: course.concepts.map((c) => (c.id === concept.id ? res.concept! : c)),
      }));
      pushToast(`✨ 已为「${concept.title}」深度补全 ${res.concept.prerequisites.length} 张详尽前置精讲卡！`);
    } else if (res.error) {
      pushToast(res.error, 'warning');
    }
  };

  const handleSavePrereqAsCard = (concept: ConceptNode, prereq: PrerequisiteNode) => {
    const card = createFlashcardFromQA({
      question: `前置基础：为什么「${prereq.title}」会影响「${concept.title}」？`,
      answer: `${prereq.explanation}\n\n**衔接关系**：${prereq.bridgeToParent}`,
      conceptId: concept.id,
      sectionId: concept.sectionId,
    });
    card.tag = '前置补盲';
    card.mnemonic = prereq.analogy;
    updateActiveCourse((course) => ({
      ...course,
      flashcards: [card, ...course.flashcards],
    }));
    pushToast('已存入 3D 闪卡库 🃏');
  };

  const handleSaveBlockAsCard = (block: SectionBlock, section: CourseSection) => {
    const card = createFlashcardFromQA({
      question: block.title
        ? `回顾《${section.title}》：${block.title}`
        : `回顾《${section.title}》中的核心要点`,
      answer: block.content,
      conceptId: block.relatedConceptId || activeCourse.concepts[0]?.id || '',
      sectionId: section.id,
    });
    card.tag = '课件划重点';
    updateActiveCourse((course) => ({
      ...course,
      flashcards: [card, ...course.flashcards],
    }));
    pushToast('已一键转为 3D 闪卡 🃏');
  };

  const handleAddUserNote = (sectionId: string, note: string) => {
    updateActiveCourse((course) => ({
      ...course,
      sections: course.sections.map((sec) =>
        sec.id === sectionId ? { ...sec, userNotes: [...sec.userNotes, note] } : sec
      ),
    }));
    pushToast('随堂批注已保存 📝');
  };

  const handleSaveAnswerAsCard = (message: ChatMessage, previousQuestion: string) => {
    const card = createFlashcardFromQA({
      question: previousQuestion,
      answer: message.content,
      conceptId: message.relatedConceptId || activeCourse.concepts[0]?.id || '',
      sectionId: message.citedSectionId || activeSectionId,
    });
    updateActiveCourse((course) => ({
      ...course,
      flashcards: [card, ...course.flashcards],
    }));
    setChatMessages((prev) =>
      prev.map((m) => (m.id === message.id ? { ...m, savedAsCard: true } : m))
    );
    pushToast('助教讲解已存入 3D 闪卡！');
  };

  const handleRecordQuizAnswer = (questionId: string, selectedIndex: number, isCorrect: boolean) => {
    const targetQ = activeCourse.quizzes.find((q) => q.id === questionId);
    updateActiveCourse((course) => {
      const nextQuizzes = course.quizzes.map((q) =>
        q.id === questionId
          ? {
              ...q,
              lastSelectedIndex: selectedIndex,
              lastResult: (isCorrect ? 'correct' : 'wrong') as 'correct' | 'wrong',
              wrongCount: isCorrect ? q.wrongCount || 0 : (q.wrongCount || 0) + 1,
            }
          : q
      );

      // Capture first-round diagnostic baseline once student answers first 2 questions (or 1 on tiny decks)
      let baselineQuizAccuracy = course.baselineQuizAccuracy;
      let baselineQuizSampleSize = course.baselineQuizSampleSize;
      if (baselineQuizAccuracy === undefined) {
        const attempted = nextQuizzes.filter((q) => q.lastResult !== undefined);
        const minSample = Math.min(2, nextQuizzes.length);
        if (attempted.length >= minSample) {
          const correctCount = attempted.filter((q) => q.lastResult === 'correct').length;
          baselineQuizAccuracy = Math.round((correctCount / attempted.length) * 100);
          baselineQuizSampleSize = attempted.length;
        }
      }

      const updated: Course = {
        ...course,
        quizzes: nextQuizzes,
        baselineQuizAccuracy,
        baselineQuizSampleSize,
      };
      if (!targetQ) return updated;
      const newMastery = recomputeConceptMastery(updated, targetQ.conceptId);
      return {
        ...updated,
        concepts: updated.concepts.map((c) =>
          c.id === targetQ.conceptId ? { ...c, mastery: newMastery } : c
        ),
      };
    });
  };

  const handleRetrySingleQuiz = (questionId: string) => {
    updateActiveCourse((course) => ({
      ...course,
      quizzes: course.quizzes.map((q) =>
        q.id === questionId
          ? {
              ...q,
              lastResult: undefined,
              lastSelectedIndex: undefined,
            }
          : q
      ),
    }));
    pushToast('已重置本题，可重新选择作答 🔄', 'info');
  };

  const handleResetAllQuizzes = () => {
    const courseQuizIds = new Set(activeCourse.quizzes.map((q) => q.id));
    updateActiveCourse((course) => ({
      ...course,
      quizzes: course.quizzes.map((q) => ({
        ...q,
        lastResult: undefined,
        lastSelectedIndex: undefined,
        aiDetailedExplanation: undefined,
        aiDetailedUsedOnline: undefined,
        aiDetailedModel: undefined,
      })),
    }));
    setPendingNewQuizByCourse((prev) => {
      const next = { ...prev };
      delete next[activeCourse.id];
      return next;
    });
    setExplainingQuizById((prev) => {
      const next = { ...prev };
      for (const qId of courseQuizIds) {
        if (!next[qId]?.loading) delete next[qId];
      }
      return next;
    });
    setActiveQuizId(activeCourse.quizzes[0]?.id ?? null);
    pushToast(`已重置本课全部 ${activeCourse.quizzes.length} 道题，可以重新作答 🔄`, 'info');
  };

  const handleExplainQuizQuestion = async (
    question: QuizQuestion,
    selectedIndex: number | undefined
  ): Promise<void> => {
    if (explainingQuizLockRef.current[question.id]) return;
    explainingQuizLockRef.current[question.id] = true;
    const targetCourse = activeCourse;

    setExplainingQuizById((prev) => ({
      ...prev,
      [question.id]: { loading: true, streamingText: '' },
    }));

    try {
      const res = await explainQuizQuestionWithAI({
        course: targetCourse,
        question,
        selectedIndex,
        config: aiConfig,
        onChunk: (accumulated) => {
          setExplainingQuizById((prev) => ({
            ...prev,
            [question.id]: { loading: true, streamingText: accumulated },
          }));
        },
      });
      if (res.content) {
        setCourses((prev) =>
          prev.map((course) =>
            course.id === targetCourse.id
              ? {
                  ...course,
                  quizzes: course.quizzes.map((q) =>
                    q.id === question.id
                      ? {
                          ...q,
                          aiDetailedExplanation: res.content,
                          aiDetailedUsedOnline: res.usedOnlineAI,
                          aiDetailedModel: res.usedModel,
                        }
                      : q
                  ),
                }
              : course
          )
        );
        setExplainingQuizById((prev) => {
          const next = { ...prev };
          delete next[question.id];
          return next;
        });
      } else {
        const errMsg = res.error || 'AI 详细解析生成失败，请稍后重试。';
        pushToast(errMsg, 'warning');
        setExplainingQuizById((prev) => ({
          ...prev,
          [question.id]: { loading: false, streamingText: '', error: errMsg },
        }));
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : '生成详细解析失败，请重试。';
      pushToast(errMsg, 'warning');
      setExplainingQuizById((prev) => ({
        ...prev,
        [question.id]: { loading: false, streamingText: '', error: errMsg },
      }));
    } finally {
      delete explainingQuizLockRef.current[question.id];
    }
  };

  const handleAskTutorAboutQuiz = (question: QuizQuestion, selectedIndex?: number) => {
    const optionsText = question.options
      .map((opt, idx) => `${String.fromCharCode(65 + idx)}. ${opt}`)
      .join('；');
    const correctLetter = String.fromCharCode(65 + question.correctIndex);
    const correctOpt = question.options[question.correctIndex] ?? '';
    const hasPicked =
      typeof selectedIndex === 'number' &&
      selectedIndex >= 0 &&
      selectedIndex < question.options.length;
    const pickedStr = hasPicked
      ? `${String.fromCharCode(65 + selectedIndex)}. ${question.options[selectedIndex]}`
      : '尚未记录';
    const prompt = `我刚做了这道题，想继续追问一下：\n题目：${question.question}\n选项：${optionsText}\n我的选择：${pickedStr}｜标准答案：${correctLetter}. ${correctOpt}\n请结合原课件，帮我换个更通俗的角度讲透核心原理，并举一个类似的期末变形问法！`;
    handleNavigate('tutor', {
      conceptId: question.conceptId,
      sectionId: question.sectionId,
      prompt,
    });
  };

  const handleVerifyAndFixQuiz = async (question: QuizQuestion) => {
    if (verifyingQuizById[question.id]) return;
    if (!onlineReady) {
      pushToast('请先在右上角配置在线 AI 模型后再使用「核验纠错」', 'warning');
      setSettingsOpen(true);
      return;
    }
    const targetCourse = activeCourse;
    setVerifyingQuizById((prev) => ({ ...prev, [question.id]: true }));
    try {
      const res = await verifyAndFixQuizQuestion({
        course: targetCourse,
        question,
        config: aiConfig,
      });
      if (res.status === 'fixed' && res.fixedQuestion) {
        const fixed = res.fixedQuestion;
        setCourses((prev) =>
          prev.map((course) => {
            if (course.id !== targetCourse.id) return course;
            const updated: Course = {
              ...course,
              quizzes: course.quizzes.map((q) => {
                if (q.id !== question.id) return q;
                const picked = q.lastSelectedIndex;
                const hasPick = typeof picked === 'number' && picked >= 0 && picked < q.options.length;
                const nowCorrect = hasPick ? picked === fixed.correctIndex : undefined;
                return {
                  ...q,
                  correctIndex: fixed.correctIndex,
                  explanation: fixed.explanation,
                  trapNote: fixed.trapNote,
                  aiDetailedExplanation: undefined,
                  aiDetailedUsedOnline: undefined,
                  aiDetailedModel: undefined,
                  lastResult: hasPick ? (nowCorrect ? 'correct' : 'wrong') : q.lastResult,
                  wrongCount:
                    hasPick && nowCorrect && (q.wrongCount ?? 0) > 0
                      ? Math.max(0, (q.wrongCount ?? 1) - 1)
                      : q.wrongCount,
                };
              }),
            };
            const newMastery = recomputeConceptMastery(updated, question.conceptId);
            return {
              ...updated,
              concepts: updated.concepts.map((c) =>
                c.id === question.conceptId ? { ...c, mastery: newMastery } : c
              ),
            };
          })
        );
        pushToast(`✅ ${res.reason}`, 'success');
      } else if (res.status === 'confirmed') {
        pushToast(res.reason, 'info');
      } else {
        pushToast(res.reason, 'warning');
      }
    } finally {
      setVerifyingQuizById((prev) => {
        const next = { ...prev };
        delete next[question.id];
        return next;
      });
    }
  };

  const handleDeleteQuizQuestion = (questionId: string) => {
    if (activeCourse.quizzes.length <= 1) {
      pushToast('题库至少保留 1 道题，可点右上角「AI 再出 5 道新题」补充后再移除', 'info');
      return;
    }
    const remaining = activeCourse.quizzes.filter((q) => q.id !== questionId);
    updateActiveCourse((course) => ({
      ...course,
      quizzes: course.quizzes.filter((q) => q.id !== questionId),
    }));
    if (activeQuizId === questionId) {
      setActiveQuizId(remaining[0]?.id ?? null);
    }
    pushToast('已从本题库中移除该题 🗑️', 'info');
  };

  const handleSaveMistakeAsCard = (question: QuizQuestion, isCorrect: boolean) => {
    const card = createFlashcardFromMistake(question, isCorrect);
    updateActiveCourse((course) => ({
      ...course,
      flashcards: [card, ...course.flashcards],
    }));
    pushToast(
      isCorrect
        ? '好题已存入闪卡库，考前方便速刷 🃏'
        : '错题已存入闪卡库，考前记得翻一遍 🃏'
    );
  };

  const handleGenerateMoreQuizzes = async (
    focusConceptId?: string,
    preferConceptIds?: string[]
  ): Promise<void> => {
    if (!activeCourse) return;
    const targetCourse = activeCourse;
    const baseQuizCount = targetCourse.quizzes.length;
    const targetCount = 5;
    if (generatingQuizLockRef.current[targetCourse.id]) return;
    generatingQuizLockRef.current[targetCourse.id] = true;
    setGeneratingQuizByCourse((prev) => ({
      ...prev,
      [targetCourse.id]: { generated: 0, target: targetCount },
    }));
    setPendingNewQuizByCourse((prev) => {
      if (!prev[targetCourse.id]) return prev;
      const next = { ...prev };
      delete next[targetCourse.id];
      return next;
    });

    const streamedIds: string[] = [];
    const streamedIdSet = new Set<string>();
    let firstNewQuizId: string | null = null;
    let jumpedToFirst = false;
    let statusInfo: { usedOnlineAI: boolean; error?: string; note?: string } | undefined;

    const commitQuizBatchItem = (question: QuizQuestion, generatedCount: number, target: number) => {
      if (!streamedIdSet.has(question.id)) {
        streamedIdSet.add(question.id);
        streamedIds.push(question.id);
      }
      if (!firstNewQuizId) firstNewQuizId = question.id;

      // Append new questions cleanly to the END of course.quizzes so existing question numbers never shift
      setCourses((prev) =>
        prev.map((course) => {
          if (course.id !== targetCourse.id) return course;
          if (course.quizzes.some((q) => q.id === question.id)) return course;
          return { ...course, quizzes: [...course.quizzes, question] };
        })
      );

      const startNum = baseQuizCount + 1;
      const endNum = baseQuizCount + streamedIds.length;
      setLatestNewBatchByCourse((prev) => ({
        ...prev,
        [targetCourse.id]: { startNum, endNum, ids: [...streamedIds] },
      }));

      setGeneratingQuizByCourse((prev) => ({
        ...prev,
        [targetCourse.id]: { generated: generatedCount, target },
      }));

      const canAutoJump =
        activeTabRef.current === 'quiz' &&
        activeCourseIdRef.current === targetCourse.id &&
        !quizReadingExplainRef.current;

      if (!jumpedToFirst && canAutoJump && firstNewQuizId) {
        jumpedToFirst = true;
        setActiveQuizId(firstNewQuizId);
      } else if (!jumpedToFirst && firstNewQuizId) {
        setPendingNewQuizByCourse((prev) => ({
          ...prev,
          [targetCourse.id]: {
            count: streamedIds.length,
            firstQuizId: firstNewQuizId!,
            startNum,
            endNum,
          },
        }));
      }
    };

    try {
      const newQuizzes = await generateMoreQuizzes({
        course: targetCourse,
        focusConceptId,
        preferConceptIds,
        count: targetCount,
        config: aiConfig,
        onQuestionReady: (question, progress) => {
          commitQuizBatchItem(question, progress.generated, progress.target);
        },
        onStatus: (info) => {
          statusInfo = info;
        },
      });

      const unstreamed = newQuizzes.filter((q) => !streamedIdSet.has(q.id));
      if (unstreamed.length > 0) {
        if (!firstNewQuizId) firstNewQuizId = unstreamed[0].id;
        for (const q of unstreamed) {
          streamedIdSet.add(q.id);
          streamedIds.push(q.id);
        }
        setCourses((prev) =>
          prev.map((course) => {
            if (course.id !== targetCourse.id) return course;
            const existingIds = new Set(course.quizzes.map((q) => q.id));
            const toAppend = unstreamed.filter((q) => !existingIds.has(q.id));
            if (toAppend.length === 0) return course;
            return { ...course, quizzes: [...course.quizzes, ...toAppend] };
          })
        );
        const startNum = baseQuizCount + 1;
        const endNum = baseQuizCount + streamedIds.length;
        setLatestNewBatchByCourse((prev) => ({
          ...prev,
          [targetCourse.id]: { startNum, endNum, ids: [...streamedIds] },
        }));
        const canAutoJump =
          activeTabRef.current === 'quiz' &&
          activeCourseIdRef.current === targetCourse.id &&
          !quizReadingExplainRef.current;
        if (!jumpedToFirst && canAutoJump && firstNewQuizId) {
          jumpedToFirst = true;
          setActiveQuizId(firstNewQuizId);
        } else if (!jumpedToFirst && firstNewQuizId) {
          setPendingNewQuizByCourse((prev) => ({
            ...prev,
            [targetCourse.id]: {
              count: streamedIds.length,
              firstQuizId: firstNewQuizId!,
              startNum,
              endNum,
            },
          }));
        }
      }

      if (newQuizzes.length > 0) {
        const startNum = baseQuizCount + 1;
        const endNum = baseQuizCount + newQuizzes.length;
        const rangeLabel = endNum > startNum ? `第 ${startNum}–${endNum} 题` : `第 ${startNum} 题`;
        if (statusInfo?.note) {
          pushToast(`已在末尾追加 ${rangeLabel}（${statusInfo.note}）`, 'info');
        } else {
          pushToast(
            statusInfo?.usedOnlineAI
              ? `✨ 已在末尾追加 ${rangeLabel}（共 ${newQuizzes.length} 道不重复新题）🎯`
              : `已在末尾补充 ${rangeLabel} 🎯`
          );
        }
      } else if (statusInfo?.error) {
        pushToast(statusInfo.error, 'warning');
      }
    } finally {
      delete generatingQuizLockRef.current[targetCourse.id];
      setGeneratingQuizByCourse((prev) => {
        const next = { ...prev };
        delete next[targetCourse.id];
        return next;
      });
    }
  };

  const handleRateFlashcard = (cardId: string, rating: 'again' | 'hard' | 'mastered') => {
    const targetCard = activeCourse.flashcards.find((c) => c.id === cardId);
    updateActiveCourse((course) => {
      const updated: Course = {
        ...course,
        flashcards: course.flashcards.map((c) =>
          c.id === cardId ? rateFlashcard(c, rating) : c
        ),
      };
      if (!targetCard || !targetCard.conceptId) return updated;
      const newMastery = recomputeConceptMastery(updated, targetCard.conceptId);
      return {
        ...updated,
        concepts: updated.concepts.map((c) =>
          c.id === targetCard.conceptId ? { ...c, mastery: newMastery } : c
        ),
      };
    });
    if (rating === 'mastered') {
      pushToast('秒杀掌握！已拉长下次复习间隔 🚀');
    }
  };

  const handleAddManualCard = (payload: {
    front: string;
    back: string;
    mnemonic?: string;
    tag: string;
    conceptId: string;
  }) => {
    const card = createFlashcardFromQA({
      question: payload.front,
      answer: payload.back,
      conceptId: payload.conceptId,
      sectionId: activeSectionId,
    });
    card.tag = payload.tag;
    card.mnemonic = payload.mnemonic;
    card.source = 'manual';
    updateActiveCourse((course) => ({
      ...course,
      flashcards: [card, ...course.flashcards],
    }));
    pushToast('新闪卡已保存 🃏');
  };

  const handleGenerateMoreCards = async () => {
    let statusInfo: { usedOnlineAI: boolean; error?: string } | undefined;
    const cards = await generateMoreFlashcards({
      course: activeCourse,
      focusConceptId: activeConceptId || undefined,
      config: aiConfig,
      onStatus: (info) => {
        statusInfo = info;
      },
    });
    if (cards.length > 0) {
      updateActiveCourse((course) => ({
        ...course,
        flashcards: [...cards, ...course.flashcards],
      }));
      pushToast(
        statusInfo?.usedOnlineAI
          ? `✨ AI 已结合课件细节新增 ${cards.length} 张不重复闪卡 🃏`
          : `已扩充 ${cards.length} 张闪卡 ✨`
      );
    } else if (statusInfo?.error) {
      pushToast(statusInfo.error, 'warning');
    }
  };

  const handleImportCourse = async (params: {
    file?: File;
    rawText?: string;
    title: string;
    accent: CourseAccent;
    iconColor: string;
    group?: string;
    onProgress?: (stage: string) => void;
  }) => {
    let text = params.rawText ?? '';
    let sourceFileName: string | undefined;

    if (params.file) {
      params.onProgress?.(`正在本地解析「${params.file.name}」并过滤封面与冗余代码…`);
      const extracted = await extractTextFromFile(params.file);
      text = extracted.text;
      sourceFileName = params.file.name;
      params.onProgress?.(`已提取 ${extracted.pageCount} 页内容，正在启动智能考点提炼…`);
    }

    const { course: created, aiEnriched, warning } = await enrichCourseWithAI({
      title: params.title,
      rawText: text,
      sourceFileName,
      config: aiConfig,
      onProgress: params.onProgress,
    });

    const styledCourse: Course = {
      ...created,
      accent: params.accent,
      iconColor: normalizeHexColor(params.iconColor),
      group: normalizeGroupName(params.group),
      emoji: '📘',
    };

    setCourses((prev) => [styledCourse, ...prev]);
    setActiveCourseId(styledCourse.id);
    setActiveTab('overview');
    if (aiEnriched && !warning) {
      pushToast(`✨ AI 已为「${styledCourse.title}」深度提炼 ${styledCourse.concepts.length} 个核心考点与期末题库！`);
    } else if (aiEnriched && warning) {
      pushToast(warning, 'warning');
    } else if (warning) {
      pushToast(`已导入本地整理版，但在线 AI 未能完成提炼：${warning}`, 'warning');
    } else {
      pushToast(`已本地导入「${styledCourse.title}」（接入在线 AI 可一键深度提炼重点）`, 'info');
    }
  };

  const handleReEnrichCourse = async () => {
    if (!activeCourse || activeCourse.isPreset || isReEnriching) return;
    if (!onlineReady) {
      pushToast('请先配置并保存一个在线 AI 模型后再深度提炼考点', 'warning');
      setSettingsOpen(true);
      return;
    }
    const sourceText =
      activeCourse.rawSourceText ||
      activeCourse.sections
        .map((s) => `${s.title}\n${s.blocks.map((b) => b.content).join('\n')}`)
        .join('\n\n');

    setIsReEnriching(true);
    setReEnrichStage('正在清理课件并发送给在线 AI 提炼专业考点…');
    try {
      const { course: enriched, aiEnriched, warning } = await enrichCourseWithAI({
        title: activeCourse.title,
        rawText: sourceText,
        sourceFileName: activeCourse.sourceFileName,
        config: aiConfig,
        onProgress: (stage) => setReEnrichStage(stage),
      });
      if (aiEnriched) {
        const merged: Course = {
          ...enriched,
          id: activeCourse.id,
          accent: activeCourse.accent,
          iconColor: activeCourse.iconColor,
          group: activeCourse.group,
          emoji: activeCourse.emoji,
          createdAt: activeCourse.createdAt,
        };
        setCourses((prev) => prev.map((c) => (c.id === activeCourse.id ? merged : c)));
        setActiveSectionId(merged.sections[0]?.id ?? '');
        setActiveConceptId(merged.concepts[0]?.id ?? '');
        pushToast(
          warning || `✨ 深度提炼完成！已生成 ${merged.concepts.length} 个专业期末考点与题库！`,
          warning ? 'warning' : 'success'
        );
      } else {
        const errMsg = warning || '在线 AI 暂时拥堵，请稍后再试或切换模型';
        updateActiveCourse((c) => ({ ...c, lastEnrichError: errMsg }));
        pushToast(errMsg, 'warning');
      }
    } catch {
      const errMsg = '重新提炼请求失败，请检查网络或切换备用模型';
      updateActiveCourse((c) => ({ ...c, lastEnrichError: errMsg }));
      pushToast(errMsg, 'warning');
    } finally {
      setIsReEnriching(false);
      setReEnrichStage('');
    }
  };

  const handleDeleteCourse = (courseId: string) => {
    const target = courses.find((c) => c.id === courseId);
    if (target?.isPreset) {
      const dismissed = loadDismissedPresetIds();
      saveDismissedPresetIds([...dismissed, courseId]);
    }
    const remaining = courses.filter((c) => c.id !== courseId);
    setCourses(remaining);
    if (activeCourseId === courseId) {
      setActiveCourseId(remaining[0]?.id ?? '');
    }
    pushToast(
      target?.isPreset
        ? `已删去示例课程「${target.title}」（需要时可在「收纳」中恢复）`
        : '已移除该导入课程',
      'info'
    );
  };

  const handleDeleteAllPresets = () => {
    const presetIdsToDismiss = [
      ...loadDismissedPresetIds(),
      ...PRESET_COURSES.map((p) => p.id),
      ...courses.filter((c) => c.isPreset).map((c) => c.id),
    ];
    saveDismissedPresetIds(presetIdsToDismiss);
    const remaining = courses.filter((c) => !c.isPreset);
    setCourses(remaining);
    if (activeCourse?.isPreset) {
      setActiveCourseId(remaining[0]?.id ?? '');
    }
    pushToast('已删去全部示例课程（需要时可在「收纳」中随时恢复）', 'info');
  };

  const handleRestorePresets = () => {
    clearDismissedPresetIds();
    const existingIds = new Set(courses.map((c) => c.id));
    const missing = structuredClone(PRESET_COURSES.filter((p) => !existingIds.has(p.id)));
    if (missing.length === 0) return;
    const nextCourses = [...courses, ...missing];
    setCourses(nextCourses);
    if (!activeCourse && missing[0]) {
      setActiveCourseId(missing[0].id);
      setActiveTab('overview');
    }
    pushToast(`已恢复 ${missing.length} 门示例课程（已收纳至「示例课程」分组）`);
  };

  const handleUpdateCourseMeta = (
    courseId: string,
    patch: { group?: string | null; iconColor?: string }
  ) => {
    setCourses((prev) =>
      prev.map((course) => {
        if (course.id !== courseId) return course;
        const nextGroup =
          patch.group === undefined
            ? course.group
            : patch.group === null
              ? undefined
              : normalizeGroupName(patch.group);
        const nextColor =
          patch.iconColor !== undefined
            ? normalizeHexColor(patch.iconColor)
            : course.iconColor;
        const nextAccent = nextColor ? inferAccentFromHex(nextColor) : course.accent;
        return {
          ...course,
          group: nextGroup,
          iconColor: nextColor,
          accent: nextAccent,
        };
      })
    );
    if (patch.group !== undefined) {
      pushToast(
        patch.group ? `已收纳至「${patch.group}」分组` : '已从分组移出为独立课程',
        'info'
      );
    }
  };

  const handleBatchGroupCourses = (courseIds: string[], groupName: string, iconColor?: string) => {
    const cleanGroup = normalizeGroupName(groupName);
    if (!cleanGroup || courseIds.length === 0) return;
    const idSet = new Set(courseIds);
    const safeColor = normalizeHexColor(iconColor);
    const nextAccent = safeColor ? inferAccentFromHex(safeColor) : undefined;

    setCourses((prev) =>
      prev.map((course) =>
        idSet.has(course.id)
          ? {
              ...course,
              group: cleanGroup,
              iconColor: safeColor ?? course.iconColor,
              accent: nextAccent ?? course.accent,
            }
          : course
      )
    );
    pushToast(`已将 ${courseIds.length} 份课件收纳至「${cleanGroup}」分组 ✨`);
  };

  const handleRenameGroup = (oldName: string, newName: string) => {
    const cleanNew = normalizeGroupName(newName);
    if (!cleanNew || cleanNew === oldName) return;
    setCourses((prev) =>
      prev.map((course) =>
        normalizeGroupName(course.group) === oldName ? { ...course, group: cleanNew } : course
      )
    );
    pushToast(`分组已更名为「${cleanNew}」`, 'info');
  };

  const handleRecolorGroup = (groupName: string, iconColor: string) => {
    const safeColor = normalizeHexColor(iconColor);
    if (!safeColor) return;
    const nextAccent = inferAccentFromHex(safeColor);
    setCourses((prev) =>
      prev.map((course) =>
        normalizeGroupName(course.group) === groupName
          ? { ...course, iconColor: safeColor, accent: nextAccent }
          : course
      )
    );
  };

  const handleUngroupAll = (groupName: string) => {
    setCourses((prev) =>
      prev.map((course) =>
        normalizeGroupName(course.group) === groupName ? { ...course, group: undefined } : course
      )
    );
    pushToast(`已解散「${groupName}」分组（所有课件均完整保留）`, 'info');
  };

  const handleOpenImportForGroup = (groupName?: string, color?: string) => {
    setImportDefaults(groupName ? { group: groupName, color } : null);
    setImportOpen(true);
  };

  const handleSaveAIConfig = (nextConfig: AIConfig) => {
    setAIConfig(nextConfig);
    saveAIConfig(nextConfig);
    pushToast(
      isOnlineAIReady(nextConfig) ? '在线 AI 引擎已生效 ⚡' : '已切换为离线体验模式',
      'success'
    );
  };

  const handleExportBackup = () => {
    const json = exportBackupJson(courses);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `学得通-学习记录备份-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('学习记录 JSON 备份已下载');
  };

  const handleImportBackup = (json: string) => {
    const parsed = importBackupJson(json);
    if (!parsed || parsed.length === 0) {
      pushToast('备份文件格式无效，请检查后重试', 'warning');
      return;
    }
    setCourses(parsed);
    setActiveCourseId(parsed[0].id);
    pushToast(`已恢复 ${parsed.length} 门课程的学习进度！`);
  };

  const handleResetPresets = () => {
    clearDismissedPresetIds();
    const fresh = structuredClone(PRESET_COURSES);
    setCourses(fresh);
    setActiveCourseId(fresh[0].id);
    setChatMessages([]);
    setActiveTab('overview');
    pushToast('已重置为初始演示状态', 'info');
    setSettingsOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        courses={courses}
        activeCourseId={activeCourse?.id ?? ''}
        aiConfig={aiConfig}
        isOnlineReady={onlineReady}
        onSelectCourse={(id) => {
          setActiveCourseId(id);
          setActiveTab('overview');
          setShowReader(false);
        }}
        onDeleteCourse={handleDeleteCourse}
        onDeleteAllPresets={handleDeleteAllPresets}
        onOpenImport={() => {
          setImportDefaults(null);
          setImportOpen(true);
        }}
        onOpenImportForGroup={handleOpenImportForGroup}
        onOpenOrganizer={() => setOrganizerOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {!activeCourse || !analytics ? (
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
          <div className="animate-fade-up w-full rounded-[32px] border border-sky-100/90 bg-white px-6 py-10 text-center shadow-lg shadow-sky-900/5 sm:px-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-500 to-teal-400 text-white shadow-md shadow-sky-500/20">
              <Sparkles className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              工作台已清空，导入你的复习课件吧
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-500">
              要体验完整的 AI 深度提炼考点、前置补盲、紧扣课件答疑与定制刷题功能，请在右上方配置你的 AI Key，并导入要复习的 PPT / PDF / Word 课件。
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setImportDefaults(null);
                  setImportOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-teal-500 px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-sky-500/25 transition-colors hover:from-sky-600 hover:to-teal-600"
              >
                <Upload className="h-4 w-4" />
                <span>导入要复习的课程</span>
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50/90 px-5 py-3 text-sm font-bold text-sky-700 transition-colors hover:bg-sky-100"
              >
                <KeyRound className="h-4 w-4" />
                <span>{onlineReady ? '管理右上角 AI Key' : '去右上方配置 AI Key'}</span>
              </button>
            </div>
            <div className="mt-6 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={handleRestorePresets}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 transition-colors hover:text-sky-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>重新恢复 3 门示范示例课程</span>
              </button>
            </div>
          </div>
        </main>
      ) : (
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
        {/* Stepped Navigation Strip */}
        <WorkbenchTabs
          activeTab={activeTab}
          accent={activeCourse.accent}
          dueFlashcardsCount={analytics.dueFlashcards}
          showReader={showReader}
          onChangeTab={(tab) => {
            setActiveTab(tab);
            setShowReader(false);
          }}
          onToggleReader={() => setShowReader((prev) => !prev)}
        />

        {/* Live Re-Enrich Progress Banner (Shown Whenever Re-Enriching Even Already-Enriched Courses) */}
        {isReEnriching && activeCourse.aiEnriched && (
          <div className="mx-auto flex w-full max-w-5xl items-center gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/90 px-4 py-3 text-xs font-bold text-sky-900 shadow-2xs">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-sky-600" />
            <span>{reEnrichStage || 'AI 正在按 3 步重新提炼左侧专题与右侧详细精讲…'}</span>
          </div>
        )}

        {/* Clear Status & 1-Click Recovery Banner for Un-Enriched Imported Courses */}
        {!activeCourse.isPreset && !activeCourse.aiEnriched && (
          <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/90 px-4 py-3 text-xs text-amber-900 shadow-2xs">
            <div className="flex min-w-0 flex-1 items-start gap-2.5">
              {isReEnriching ? (
                <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-sky-600" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              )}
              <div className="space-y-0.5">
                <p className="font-bold text-amber-950">
                  {isReEnriching
                    ? reEnrichStage || '在线 AI 正在深度提炼专业考点…'
                    : '当前展示的是「本地初版整理」，尚未完成在线 AI 深度提炼'}
                </p>
                {!isReEnriching && (
                  <p className="text-[11px] leading-relaxed text-amber-800/90">
                    {activeCourse.lastEnrichError
                      ? `上次 AI 提炼未成功：${activeCourse.lastEnrichError}。`
                      : '若这是之前缓存的旧课件或离线导入结果，点击右侧按钮即可用在线 AI 按本课程专业内容重新提炼考点。'}
                    {!activeCourse.rawSourceText && '（旧版导入记录不含原始全文，建议点「重新导入」上传原文件效果最佳）'}
                  </p>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {!activeCourse.rawSourceText && (
                <button
                  type="button"
                  onClick={() => setImportOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-white px-3 py-1.5 text-xs font-bold text-amber-800 transition hover:bg-amber-100/60"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>重新导入原文件</span>
                </button>
              )}
              <button
                type="button"
                disabled={isReEnriching}
                onClick={() => void handleReEnrichCourse()}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-sky-500 to-teal-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:from-sky-600 hover:to-teal-600 disabled:opacity-60"
              >
                {isReEnriching ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>提炼中…</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{onlineReady ? '立即用 AI 深度提炼考点' : '配置在线 AI 深度提炼'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Content Stage: Centered Focus Mode by Default, Clean Split When Reader Is Toggled */}
        {activeTab === 'overview' ? (
          <CourseOverview
            course={activeCourse}
            analytics={analytics}
            examDate={examDate}
            isOnlineReady={onlineReady}
            isReEnriching={isReEnriching}
            onChangeExamDate={(nextDate) => {
              setExamDate(nextDate);
              pushToast(`已更新期末目标日期为 ${nextDate}`, 'info');
            }}
            onNavigate={handleNavigate}
            onToggleMastery={handleToggleMastery}
            onOpenImport={() => {
              setImportDefaults(null);
              setImportOpen(true);
            }}
            onOpenTour={() => setTourOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenOrganizer={() => setOrganizerOpen(true)}
            onDeleteAllPresets={handleDeleteAllPresets}
            onReEnrichCourse={() => void handleReEnrichCourse()}
          />
        ) : (
          <div
            className={`grid items-start gap-6 ${
              showReader ? 'lg:grid-cols-[360px_minmax(0,1fr)]' : 'mx-auto w-full max-w-4xl grid-cols-1'
            }`}
          >
            {showReader && (
              <div className="animate-fade-up lg:sticky lg:top-4 lg:max-h-[calc(100vh-32px)]">
                <CourseReader
                  course={activeCourse}
                  activeSectionId={activeSectionId}
                  highlightedSectionId={highlightedSectionId}
                  onSelectSection={(secId) => {
                    setActiveSectionId(secId);
                    const matchedConcept = activeCourse.concepts.find((c) => c.sectionId === secId);
                    if (matchedConcept) {
                      setActiveConceptId(matchedConcept.id);
                    }
                  }}
                  onAskAboutBlock={(block, section) => {
                    const snippet = block.title || block.content.slice(0, 36);
                    handleNavigate('tutor', {
                      sectionId: section.id,
                      conceptId: block.relatedConceptId,
                      prompt: `结合《${section.title}》里的「${snippet}」，用大白话帮我讲透原理并说说期末怎么考？`,
                    });
                  }}
                  onJumpToPrereq={(conceptId, sectionId) =>
                    handleNavigate('prereq', { conceptId, sectionId })
                  }
                  onSaveBlockAsCard={handleSaveBlockAsCard}
                  onAddUserNote={handleAddUserNote}
                  onClose={() => setShowReader(false)}
                />
              </div>
            )}

            <div className="min-w-0">
              {activeTab === 'prereq' && (
                <PrerequisiteTree
                  course={activeCourse}
                  activeConceptId={activeConceptId}
                  isOnlineReady={onlineReady}
                  onSelectConcept={(cid) => {
                    setActiveConceptId(cid);
                    const found = activeCourse.concepts.find((c) => c.id === cid);
                    if (found) setActiveSectionId(found.sectionId);
                  }}
                  onTogglePrereqUnderstood={handleTogglePrereqUnderstood}
                  onDigDeeper={handleDigDeeper}
                  onExpandConcept={handleExpandConcept}
                  onAskTutor={(prompt, conceptId, sectionId) =>
                    handleNavigate('tutor', { prompt, conceptId, sectionId })
                  }
                  onSavePrereqAsCard={handleSavePrereqAsCard}
                  onMarkConceptMastered={handleMarkConceptMastered}
                />
              )}

              {activeTab === 'tutor' && (
                <TutorPanel
                  course={activeCourse}
                  messages={chatMessages}
                  mode={tutorMode}
                  isGenerating={isTutorGenerating}
                  isOnlineReady={onlineReady}
                  activeSectionId={activeSectionId}
                  onChangeMode={setTutorMode}
                  onSendMessage={(q) => void handleSendMessage(q)}
                  onClearChat={() => {
                    setChatMessages([]);
                    pushToast('对话已清空', 'info');
                  }}
                  onCiteClick={triggerSectionHighlight}
                  onJumpPrereq={(conceptId, sectionId) =>
                    handleNavigate('prereq', { conceptId, sectionId })
                  }
                  onSaveAnswerAsCard={handleSaveAnswerAsCard}
                  onOpenSettings={() => setSettingsOpen(true)}
                />
              )}

              {activeTab === 'quiz' && (
                <QuizPanel
                  course={activeCourse}
                  focusConceptId={quizFocusConceptId}
                  activeQuizId={activeQuizId}
                  isOnlineReady={onlineReady}
                  isGeneratingQuizzes={Boolean(generatingQuizByCourse[activeCourse.id])}
                  quizGenProgress={generatingQuizByCourse[activeCourse.id] ?? null}
                  latestNewBatch={latestNewBatchByCourse[activeCourse.id] ?? null}
                  pendingNewQuiz={pendingNewQuizByCourse[activeCourse.id] ?? null}
                  explainingQuizById={explainingQuizById}
                  verifyingQuizById={verifyingQuizById}
                  onDismissPendingNewQuiz={() =>
                    setPendingNewQuizByCourse((prev) => {
                      const next = { ...prev };
                      delete next[activeCourse.id];
                      return next;
                    })
                  }
                  onReadingExplainChange={(reading) => {
                    quizReadingExplainRef.current = reading;
                  }}
                  onChangeActiveQuizId={setActiveQuizId}
                  onClearFocusConcept={() => setQuizFocusConceptId(null)}
                  onRecordAnswer={handleRecordQuizAnswer}
                  onRetryQuestion={handleRetrySingleQuiz}
                  onResetAllQuizzes={handleResetAllQuizzes}
                  onJumpToPrereq={(conceptId, sectionId) =>
                    handleNavigate('prereq', { conceptId, sectionId })
                  }
                  onSaveMistakeAsCard={handleSaveMistakeAsCard}
                  onGenerateMoreQuizzes={handleGenerateMoreQuizzes}
                  onExplainQuestion={handleExplainQuizQuestion}
                  onVerifyAndFixQuestion={handleVerifyAndFixQuiz}
                  onDeleteQuestion={handleDeleteQuizQuestion}
                  onAskTutorQuestion={handleAskTutorAboutQuiz}
                  onOpenAISettings={() => setSettingsOpen(true)}
                />
              )}

              {activeTab === 'flashcards' && (
                <FlashcardDeck
                  course={activeCourse}
                  onRateCard={handleRateFlashcard}
                  onAddManualCard={handleAddManualCard}
                  onGenerateMoreCards={handleGenerateMoreCards}
                />
              )}
            </div>
          </div>
        )}
      </main>
      )}

      <footer className="mt-8 border-t border-slate-200/60 py-5 text-center text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4">
          <span className="font-semibold text-slate-500">学得通 · BUCT 期末学习搭子</span>
          <span className="hidden text-slate-300 sm:inline">·</span>
          <button
            type="button"
            onClick={() => setTourOpen(true)}
            className="inline-flex items-center gap-1 font-semibold text-sky-700 transition-colors hover:text-sky-900 hover:underline"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>使用说明与 1 分钟演示</span>
          </button>
          <span className="hidden text-slate-300 sm:inline">·</span>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            <span>所有课件与 API Key 仅保存在本地浏览器，不上传第三方服务器</span>
          </span>
        </div>
      </footer>

      <QuickTourModal
        open={tourOpen}
        isOnlineReady={onlineReady}
        onClose={() => setTourOpen(false)}
        onJumpTab={(tab) => handleNavigate(tab)}
        onOpenImport={() => {
          setImportDefaults(null);
          setImportOpen(true);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <ImportModal
        open={importOpen}
        isOnlineAIReady={onlineReady}
        existingGroups={userExistingGroups}
        groupColors={groupColors}
        initialGroup={importDefaults?.group}
        initialColor={importDefaults?.color}
        onClose={() => {
          setImportOpen(false);
          setImportDefaults(null);
        }}
        onImportFile={handleImportCourse}
      />

      <CourseOrganizerModal
        open={organizerOpen}
        courses={courses}
        activeCourseId={activeCourse?.id ?? ''}
        hasMissingPresets={hasMissingPresets}
        onClose={() => setOrganizerOpen(false)}
        onSelectCourse={(id) => {
          setActiveCourseId(id);
          setActiveTab('overview');
          setShowReader(false);
        }}
        onDeleteCourse={handleDeleteCourse}
        onDeleteAllPresets={handleDeleteAllPresets}
        onRestorePresets={handleRestorePresets}
        onUpdateCourseMeta={handleUpdateCourseMeta}
        onBatchGroupCourses={handleBatchGroupCourses}
        onRenameGroup={handleRenameGroup}
        onRecolorGroup={handleRecolorGroup}
        onUngroupAll={handleUngroupAll}
        onOpenImport={() => {
          setImportDefaults(null);
          setImportOpen(true);
        }}
        onOpenImportForGroup={handleOpenImportForGroup}
      />

      <AISettingsModal
        open={settingsOpen}
        config={aiConfig}
        presets={providerOptions}
        onClose={() => setSettingsOpen(false)}
        onSaveConfig={handleSaveAIConfig}
        onTestConnection={testAIConnection}
        onFetchModels={fetchUpstreamModels}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetPresets={handleResetPresets}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}
