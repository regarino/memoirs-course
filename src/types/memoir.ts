export type TextScale = 'standard' | 'large' | 'xlarge';
export type ThemeMode = 'warm' | 'high-contrast';
export type SpeechRate = 'normal' | 'relaxed';

export type AIProvider = 'prompt-only' | 'gemini' | 'openai';

export interface AISettings {
  provider: AIProvider;
  apiKey: string;
  model: string;
}

export interface AccessibilitySettings {
  textScale: TextScale;
  theme: ThemeMode;
  speechRate: SpeechRate;
}

export type VoiceStyle =
  | 'warm-conversational'
  | 'witty-playful'
  | 'reflective-poetic'
  | 'plainspoken-direct';

export interface AuthorProfile {
  authorName: string;
  birthYear: string;
  hometown: string;
  memoirTitle: string;
  memoirSubtitle: string;
  audience: string;
  memoirFocus: string;
  dedication: string;
  aboutAuthor: string;
  voiceStyle: VoiceStyle;
  voiceSampleNotes: string;
}

export type LifeEra =
  | 'Childhood & Roots'
  | 'Teen & Coming of Age'
  | 'Young Adulthood'
  | 'Family & Career'
  | 'Turning Points'
  | 'Later Chapters & Wisdom';

export interface TimelineEvent {
  id: string;
  year: string;
  era: LifeEra;
  title: string;
  notes: string;
  people: string;
  place: string;
  isAnchorStory: boolean;
}

export interface InterviewMessage {
  id: string;
  role: 'ai' | 'user';
  text: string;
  timestamp: number;
}

export interface InterviewSession {
  id: string;
  topic: string;
  linkedTimelineId?: string;
  messages: InterviewMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface RevisionChecklist {
  checkedNamesAndDates: boolean;
  soundsLikeMyVoice: boolean;
  readAloudOnce: boolean;
  addedSensoryDetails: boolean;
}

export interface MemoirChapter {
  id: string;
  title: string;
  era: string;
  summary: string;
  content: string;
  linkedTimelineId?: string;
  order: number;
  updatedAt: number;
  revisionChecklist: RevisionChecklist;
}

export type KeepsakeKind = 'photo' | 'document' | 'audio';

export interface KeepsakeItem {
  id: string;
  kind: KeepsakeKind;
  name: string;
  mimeType: string;
  dataUrl: string; // Stored in IndexedDB media store
  caption: string;
  year: string;
  people: string;
  storyNote: string;
  linkedChapterId: string | null;
  createdAt: number;
}

export type BookTheme = 'classic-cream' | 'heritage-navy' | 'botanical-sage' | 'warm-terracotta';

export interface BookDesign {
  theme: BookTheme;
  coverPhotoId: string | null;
  includeTableOfContents: boolean;
  includeTimeline: boolean;
  includeKeepsakeGallery: boolean;
  fontStyle: 'classic-serif' | 'clean-sans';
}

export interface MemoirProject {
  id: string;
  profile: AuthorProfile;
  timeline: TimelineEvent[];
  chapters: MemoirChapter[];
  interviews: InterviewSession[];
  bookDesign: BookDesign;
  completedStepIds: string[];
  aiSparks: string[];
  lastSavedAt: number;
}

export interface BackupBundle {
  version: number;
  exportedAt: string;
  project: MemoirProject;
  keepsakes: KeepsakeItem[];
}

export type ActiveView =
  | { type: 'home' }
  | { type: 'lesson'; stepId: string }
  | { type: 'chapters' }
  | { type: 'keepsakes' }
  | { type: 'book' }
  | { type: 'instructor' }
  | { type: 'marketing' };
