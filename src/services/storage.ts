import type {
  AIConfig, ChatMessage, ConceptNode, Course, CourseSection, Flashcard,
  FormulaSymbol, PrerequisiteNode, PresetQAItem, QuizQuestion, SectionBlock, TutorMode,
} from '../types';
import { repairStoredQuiz } from './quizUtils';
import { DEMO_COURSE_GROUP } from './courseGroups';

const COURSES_KEY = 'xuedetong_courses_v1';
const DISMISSED_PRESETS_KEY = 'xuedetong_dismissed_presets_v1';
const PRESET_GROUP_MIGRATED_KEY = 'xuedetong_preset_group_v1';
const AI_CONFIG_KEY = 'xuedetong_ai_config_v1';
const CHATS_KEY = 'xuedetong_chats_v1';
const TUTOR_MODE_KEY = 'xuedetong_tutor_mode_v1';
const ACTIVE_COURSE_KEY = 'xuedetong_active_course_v1';
const EXAM_DATE_KEY = 'xuedetong_exam_date_v1';
const DEFAULT_AI_CONFIG: AIConfig = {
  provider: 'offline',
  apiKey: '',
  baseUrl: 'https://bigmodel.cn/api/paas/v4',
  model: 'glm-4-flash-250414',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

function isOneOf(value: unknown, ...choices: string[]): boolean {
  return isString(value) && choices.includes(value);
}

function isArrayOf<T>(value: unknown, check: (item: unknown) => item is T): value is T[] {
  return Array.isArray(value) && value.every(check);
}

function isOptional(value: unknown, check: (value: unknown) => boolean): boolean {
  return value === undefined || check(value);
}

function isFormulaSymbol(value: unknown): value is FormulaSymbol {
  return isRecord(value) && isString(value.symbol) && isString(value.meaning);
}

function isPrerequisite(value: unknown): value is PrerequisiteNode {
  return isRecord(value) && isString(value.id) && isString(value.title)
    && isNumber(value.level) && isString(value.analogy) && isString(value.explanation)
    && isString(value.bridgeToParent) && isOptional(value.formula, isString)
    && isOptional(value.symbolGuide, (items) => isArrayOf(items, isFormulaSymbol))
    && isOptional(value.understood, isBoolean) && isOptional(value.isAIGenerated, isBoolean)
    && isOptional(value.prerequisites, (items) => isArrayOf(items, isPrerequisite));
}

function isConcept(value: unknown): value is ConceptNode {
  return isRecord(value) && isString(value.id) && isString(value.sectionId) && isString(value.title)
    && isOneOf(value.importance, '必考压轴', '高频核心', '易错细节') && isString(value.summary)
    && isString(value.intuition) && isString(value.examTrap) && isOptional(value.formula, isString)
    && isOptional(value.formulaBreakdown, (items) => isArrayOf(items, isFormulaSymbol))
    && isOneOf(value.mastery, 'weak', 'learning', 'mastered') && isArrayOf(value.prerequisites, isPrerequisite);
}

function isBlock(value: unknown): value is SectionBlock {
  return isRecord(value) && isString(value.id) && isOneOf(value.type, 'text', 'formula', 'tip', 'example')
    && isString(value.content) && isOptional(value.title, isString) && isOptional(value.relatedConceptId, isString);
}

function isSection(value: unknown): value is CourseSection {
  return isRecord(value) && isString(value.id) && isNumber(value.order) && isString(value.title)
    && isString(value.tag) && isString(value.summary) && isArrayOf(value.blocks, isBlock)
    && isArrayOf(value.userNotes, isString);
}

function isFlashcard(value: unknown): value is Flashcard {
  return isRecord(value) && isString(value.id) && isString(value.conceptId) && isOptional(value.sectionId, isString)
    && isString(value.tag) && isString(value.front) && isString(value.back)
    && isOptional(value.mnemonic, isString) && isOptional(value.pitfall, isString)
    && isOneOf(value.status, 'new', 'again', 'hard', 'mastered') && isNumber(value.repetitions)
    && isNumber(value.intervalDays) && isNumber(value.easeFactor) && isNumber(value.nextReviewAt)
    && isOptional(value.source, (source) => isOneOf(source, 'preset', 'quiz-mistake', 'tutor-saved', 'ai-generated', 'manual'));
}

function isQuiz(value: unknown): value is QuizQuestion {
  return isRecord(value) && isString(value.id) && isString(value.conceptId) && isString(value.sectionId)
    && isOneOf(value.type, 'single', 'boolean') && isOneOf(value.difficulty, '基础', '进阶', '期末真题')
    && isString(value.question) && isArrayOf(value.options, isString)
    && isNumber(value.correctIndex) && Number.isInteger(value.correctIndex)
    && value.correctIndex >= 0 && value.correctIndex < value.options.length
    && isString(value.explanation) && isString(value.trapNote) && isOptional(value.wrongCount, isNumber)
    && isOptional(value.lastResult, (result) => isOneOf(result, 'correct', 'wrong'))
    && isOptional(value.lastSelectedIndex, isNumber);
}

function isPresetQA(value: unknown): value is PresetQAItem {
  return isRecord(value) && isArrayOf(value.keywords, isString) && isString(value.sectionId)
    && isOptional(value.conceptId, isString) && isString(value.directAnswer) && isString(value.socraticAnswer)
    && isArrayOf(value.followUps, isString);
}

function isCourse(value: unknown): value is Course {
  return isRecord(value) && isString(value.id) && value.id.trim().length > 0 && isString(value.title)
    && isString(value.subtitle) && isString(value.code) && isOneOf(value.accent, 'sky', 'teal', 'amber', 'indigo', 'rose')
    && isString(value.emoji) && isOptional(value.iconColor, isString) && isOptional(value.group, isString)
    && isString(value.examHint) && isNumber(value.createdAt)
    && isOptional(value.isPreset, isBoolean) && isOptional(value.sourceFileName, isString)
    && isOptional(value.rawSourceText, isString) && isOptional(value.aiEnriched, isBoolean)
    && isOptional(value.lastEnrichError, isString)
    && isOptional(value.baselineQuizAccuracy, isNumber)
    && isOptional(value.baselineQuizSampleSize, isNumber)
    && isArrayOf(value.sections, isSection) && isArrayOf(value.concepts, isConcept)
    && isArrayOf(value.flashcards, isFlashcard) && isArrayOf(value.quizzes, isQuiz)
    && isArrayOf(value.presetQA, isPresetQA);
}

function isAIConfig(value: unknown): value is AIConfig {
  return isRecord(value) && isOneOf(value.provider, 'offline', 'zhipu', 'deepseek', 'qwen', 'siliconflow', 'custom')
    && isString(value.apiKey) && isString(value.baseUrl) && isString(value.model);
}

function isChatMessage(value: unknown): value is ChatMessage {
  return isRecord(value) && isString(value.id) && isOneOf(value.role, 'user', 'assistant')
    && isString(value.content) && isOneOf(value.mode, 'direct', 'socratic') && isNumber(value.timestamp)
    && isOptional(value.citedSectionId, isString) && isOptional(value.citedSectionTitle, isString)
    && isOptional(value.relatedConceptId, isString) && isOptional(value.savedAsCard, isBoolean)
    && isOptional(value.isFallbackNotice, isBoolean)
    && isOptional(value.suggestedFollowUps, (items) => isArrayOf(items, isString));
}

function decodeCourses(value: unknown): Course[] | null {
  if (!isArrayOf(value, isCourse) || new Set(value.map(({ id }) => id)).size !== value.length) {
    return null;
  }
  return value;
}

function readStorage(key: string): unknown {
  try {
    const value = globalThis.localStorage.getItem(key);
    return value === null ? null : JSON.parse(value);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    globalThis.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Browser privacy settings and quota limits can make local storage unavailable.
  }
}

export function loadDismissedPresetIds(): string[] {
  const value = readStorage(DISMISSED_PRESETS_KEY);
  return isArrayOf(value, isString) ? value : [];
}

export function saveDismissedPresetIds(ids: string[]): void {
  writeStorage(DISMISSED_PRESETS_KEY, Array.from(new Set(ids)));
}

export function clearDismissedPresetIds(): void {
  writeStorage(DISMISSED_PRESETS_KEY, []);
}

export function loadCourses(presets: Course[]): Course[] {
  const rawSaved = readStorage(COURSES_KEY);
  const hasSavedList = Array.isArray(rawSaved);
  const dismissedIds = new Set(loadDismissedPresetIds());
  const needsPresetGroupMigration = readStorage(PRESET_GROUP_MIGRATED_KEY) !== 1;

  const saved = (decodeCourses(rawSaved) ?? []).map((course) => {
    if (course.isPreset) {
      const freshPreset = presets.find((p) => p.id === course.id);
      const nextGroup = needsPresetGroupMigration && !course.group?.trim() ? DEMO_COURSE_GROUP : course.group;
      // Sync improved preset formulas and presetQA while preserving all user progress (mastery, quizzes, flashcards, notes)
      if (freshPreset) {
        return {
          ...course,
          group: nextGroup,
          presetQA: structuredClone(freshPreset.presetQA),
          concepts: course.concepts.map((c) => {
            const freshC = freshPreset.concepts.find((fc) => fc.id === c.id);
            return freshC ? { ...c, formula: freshC.formula } : c;
          }),
        };
      }
      return { ...course, group: nextGroup };
    }
    return { ...course, quizzes: course.quizzes.map(repairStoredQuiz) };
  });

  if (needsPresetGroupMigration) {
    writeStorage(PRESET_GROUP_MIGRATED_KEY, 1);
  }

  const savedIds = new Set(saved.map(({ id }) => id));
  const missingPresets = presets.filter(
    ({ id }) => !savedIds.has(id) && !dismissedIds.has(id)
  );
  const merged = hasSavedList
    ? [...saved, ...structuredClone(missingPresets)]
    : structuredClone(missingPresets);

  if (needsPresetGroupMigration && hasSavedList) {
    saveCourses(merged);
  }
  return merged;
}

export function saveCourses(courses: Course[]): void {
  writeStorage(COURSES_KEY, courses);
}

export function resetCourseToPreset(courseId: string, presets: Course[]): Course | null {
  const preset = presets.find(({ id }) => id === courseId);
  if (!preset) return null;

  const restored = structuredClone(preset);
  saveCourses(loadCourses(presets).map((course) => course.id === courseId ? restored : course));
  return restored;
}

export function loadAIConfig(): AIConfig {
  const value = readStorage(AI_CONFIG_KEY);
  if (!isAIConfig(value)) return { ...DEFAULT_AI_CONFIG };

  const providerKeys: NonNullable<AIConfig['providerKeys']> = {};
  if (isRecord(value.providerKeys)) {
    for (const key of ['zhipu', 'deepseek', 'qwen', 'siliconflow', 'custom'] as const) {
      if (typeof value.providerKeys[key] === 'string') {
        providerKeys[key] = value.providerKeys[key];
      }
    }
  }
  if (value.provider !== 'offline' && value.apiKey.trim() && !providerKeys[value.provider]) {
    providerKeys[value.provider] = value.apiKey;
  }

  const providerConfigs: NonNullable<AIConfig['providerConfigs']> = {};
  if (isRecord(value.providerConfigs)) {
    for (const key of ['zhipu', 'deepseek', 'qwen', 'siliconflow', 'custom'] as const) {
      const entry = value.providerConfigs[key];
      if (isRecord(entry)) {
        providerConfigs[key] = {
          baseUrl: typeof entry.baseUrl === 'string' ? entry.baseUrl : undefined,
          model: typeof entry.model === 'string' ? entry.model : undefined,
        };
      }
    }
  }

  const migratedModel =
    value.provider === 'zhipu' && (value.model === 'glm-4-flash' || value.model === 'glm-4.7-flash')
      ? 'glm-4-flash-250414'
      : value.model;
  const migratedBaseUrl = value.baseUrl.replace(
    /^https?:\/\/open\.bigmodel\.cn(\/api\/paas\/v4)/iu,
    'https://bigmodel.cn$1'
  );

  if (providerConfigs.zhipu?.baseUrl) {
    providerConfigs.zhipu.baseUrl = providerConfigs.zhipu.baseUrl.replace(
      /^https?:\/\/open\.bigmodel\.cn(\/api\/paas\/v4)/iu,
      'https://bigmodel.cn$1'
    );
  }

  return {
    ...value,
    apiKey: value.provider === 'offline' ? '' : (providerKeys[value.provider] ?? value.apiKey),
    baseUrl: migratedBaseUrl,
    model: migratedModel,
    providerKeys,
    providerConfigs,
  };
}

export function saveAIConfig(config: AIConfig): void {
  writeStorage(AI_CONFIG_KEY, config);
}

export function loadChatHistory(courseId: string): ChatMessage[] {
  const histories = readStorage(CHATS_KEY);
  if (!isRecord(histories) || !Object.hasOwn(histories, courseId)) return [];

  const messages = histories[courseId];
  return isArrayOf(messages, isChatMessage) ? messages : [];
}

export function saveChatHistory(courseId: string, messages: ChatMessage[]): void {
  const histories = readStorage(CHATS_KEY);
  writeStorage(CHATS_KEY, { ...(isRecord(histories) ? histories : {}), [courseId]: messages });
}

export function loadTutorMode(): TutorMode {
  const value = readStorage(TUTOR_MODE_KEY);
  return value === 'socratic' ? 'socratic' : 'direct';
}

export function saveTutorMode(mode: TutorMode): void {
  writeStorage(TUTOR_MODE_KEY, mode);
}

export function loadActiveCourseId(): string | null {
  const value = readStorage(ACTIVE_COURSE_KEY);
  return isString(value) && value.trim() ? value : null;
}

export function saveActiveCourseId(courseId: string): void {
  writeStorage(ACTIVE_COURSE_KEY, courseId);
}

function defaultExamDateStr(): string {
  const target = new Date(Date.now() + 14 * 86_400_000);
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(target.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadExamDate(): string {
  const value = readStorage(EXAM_DATE_KEY);
  if (isString(value) && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  return defaultExamDateStr();
}

export function saveExamDate(dateStr: string): void {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    writeStorage(EXAM_DATE_KEY, dateStr);
  }
}

export function exportBackupJson(courses: Course[]): string {
  return JSON.stringify({ version: 1, courses }, null, 2);
}

export function importBackupJson(json: string): Course[] | null {
  try {
    const backup: unknown = JSON.parse(json.replace(/^\uFEFF/, ''));
    return decodeCourses(isRecord(backup) && backup.version === 1 ? backup.courses : backup);
  } catch {
    return null;
  }
}
