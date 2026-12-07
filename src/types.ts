export type MasteryLevel = 'weak' | 'learning' | 'mastered';

export type TutorMode = 'direct' | 'socratic';

export type WorkbenchTab = 'overview' | 'prereq' | 'tutor' | 'quiz' | 'flashcards';

export type CourseAccent = 'sky' | 'teal' | 'amber' | 'indigo' | 'rose';

export interface FormulaSymbol {
  symbol: string;
  meaning: string;
}

export interface PrerequisiteNode {
  id: string;
  title: string;
  level: number;
  analogy: string;
  explanation: string;
  formula?: string;
  symbolGuide?: FormulaSymbol[];
  bridgeToParent: string;
  understood?: boolean;
  isAIGenerated?: boolean;
  prerequisites?: PrerequisiteNode[];
}

export interface ConceptNode {
  id: string;
  sectionId: string;
  title: string;
  importance: '必考压轴' | '高频核心' | '易错细节';
  summary: string;
  formula?: string;
  formulaBreakdown?: FormulaSymbol[];
  intuition: string;
  examTrap: string;
  mastery: MasteryLevel;
  prerequisites: PrerequisiteNode[];
}

export interface SectionBlock {
  id: string;
  type: 'text' | 'formula' | 'tip' | 'example';
  title?: string;
  content: string;
  relatedConceptId?: string;
}

export interface CourseSection {
  id: string;
  order: number;
  title: string;
  tag: string;
  summary: string;
  blocks: SectionBlock[];
  userNotes: string[];
}

export interface Flashcard {
  id: string;
  conceptId: string;
  sectionId?: string;
  tag: string;
  front: string;
  back: string;
  mnemonic?: string;
  pitfall?: string;
  status: 'new' | 'again' | 'hard' | 'mastered';
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: number;
  source?: 'preset' | 'quiz-mistake' | 'tutor-saved' | 'ai-generated' | 'manual';
}

export interface QuizQuestion {
  id: string;
  conceptId: string;
  sectionId: string;
  type: 'single' | 'boolean';
  difficulty: '基础' | '进阶' | '期末真题';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  trapNote: string;
  wrongCount?: number;
  lastResult?: 'correct' | 'wrong';
  lastSelectedIndex?: number;
  aiDetailedExplanation?: string;
  aiDetailedUsedOnline?: boolean;
  aiDetailedModel?: string;
}

export interface PresetQAItem {
  keywords: string[];
  sectionId: string;
  conceptId?: string;
  directAnswer: string;
  socraticAnswer: string;
  followUps: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode: TutorMode;
  citedSectionId?: string;
  citedSectionTitle?: string;
  relatedConceptId?: string;
  suggestedFollowUps?: string[];
  savedAsCard?: boolean;
  isFallbackNotice?: boolean;
  timestamp: number;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  code: string;
  accent: CourseAccent;
  emoji: string;
  iconColor?: string;
  group?: string;
  examHint: string;
  isPreset?: boolean;
  sourceFileName?: string;
  rawSourceText?: string;
  aiEnriched?: boolean;
  lastEnrichError?: string;
  baselineQuizAccuracy?: number;
  baselineQuizSampleSize?: number;
  createdAt: number;
  sections: CourseSection[];
  concepts: ConceptNode[];
  flashcards: Flashcard[];
  quizzes: QuizQuestion[];
  presetQA: PresetQAItem[];
}

export type AIProviderId = 'offline' | 'zhipu' | 'deepseek' | 'qwen' | 'siliconflow' | 'custom';

export interface AIConfig {
  provider: AIProviderId;
  apiKey: string;
  baseUrl: string;
  model: string;
  providerKeys?: Partial<Record<Exclude<AIProviderId, 'offline'>, string>>;
  providerConfigs?: Partial<Record<Exclude<AIProviderId, 'offline'>, { baseUrl?: string; model?: string }>>;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}
