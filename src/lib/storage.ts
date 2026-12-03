import {
  AccessibilitySettings,
  AISettings,
  KeepsakeItem,
  MemoirProject,
} from '../types/memoir';

const DB_NAME = 'LivingPagesMemoirDB';
const DB_VERSION = 1;
const STORE_PROJECT = 'project';
const STORE_KEEPSAKES = 'keepsakes';
const PROJECT_KEY = 'current-memoir';

const LS_ACCESSIBILITY = 'living-pages-accessibility-v1';
const LS_AI_SETTINGS = 'living-pages-ai-settings-v1';

export function createEmptyProject(): MemoirProject {
  return {
    id: PROJECT_KEY,
    profile: {
      authorName: '',
      birthYear: '',
      hometown: '',
      memoirTitle: '',
      memoirSubtitle: '',
      audience: 'My children, grandchildren, and loved ones',
      memoirFocus: 'Key turning points, favorite everyday memories, and lessons learned',
      dedication: '',
      aboutAuthor: '',
      voiceStyle: 'warm-conversational',
      voiceSampleNotes: '',
    },
    timeline: [],
    chapters: [],
    interviews: [],
    bookDesign: {
      theme: 'classic-cream',
      coverPhotoId: null,
      includeTableOfContents: true,
      includeTimeline: true,
      includeKeepsakeGallery: true,
      fontStyle: 'classic-serif',
    },
    completedStepIds: [],
    aiSparks: [],
    lastSavedAt: Date.now(),
  };
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_PROJECT)) {
        db.createObjectStore(STORE_PROJECT, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_KEEPSAKES)) {
        db.createObjectStore(STORE_KEEPSAKES, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadProject(): Promise<MemoirProject> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECT, 'readonly');
      const store = tx.objectStore(STORE_PROJECT);
      const req = store.get(PROJECT_KEY);
      req.onsuccess = () => {
        if (req.result) {
          resolve({ ...createEmptyProject(), ...req.result });
        } else {
          resolve(createEmptyProject());
        }
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('IndexedDB loadProject fallback:', err);
    return createEmptyProject();
  }
}

export async function saveProject(project: MemoirProject): Promise<void> {
  const db = await openDB();
  const payload: MemoirProject = {
    ...project,
    id: PROJECT_KEY,
    lastSavedAt: Date.now(),
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECT, 'readwrite');
    tx.objectStore(STORE_PROJECT).put(payload);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadKeepsakes(): Promise<KeepsakeItem[]> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_KEEPSAKES, 'readonly');
      const req = tx.objectStore(STORE_KEEPSAKES).getAll();
      req.onsuccess = () => {
        const list = (req.result || []) as KeepsakeItem[];
        list.sort((a, b) => b.createdAt - a.createdAt);
        resolve(list);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('IndexedDB loadKeepsakes fallback:', err);
    return [];
  }
}

export async function saveKeepsake(item: KeepsakeItem): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_KEEPSAKES, 'readwrite');
    tx.objectStore(STORE_KEEPSAKES).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteKeepsake(id: string): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_KEEPSAKES, 'readwrite');
    tx.objectStore(STORE_KEEPSAKES).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function replaceAllKeepsakes(items: KeepsakeItem[]): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_KEEPSAKES, 'readwrite');
    const store = tx.objectStore(STORE_KEEPSAKES);
    store.clear();
    for (const item of items) {
      store.put(item);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function loadAccessibilitySettings(): AccessibilitySettings {
  try {
    const raw = localStorage.getItem(LS_ACCESSIBILITY);
    if (raw) {
      return {
        textScale: 'standard',
        theme: 'warm',
        speechRate: 'normal',
        ...JSON.parse(raw),
      };
    }
  } catch {
    // ignore
  }
  return {
    textScale: 'standard',
    theme: 'warm',
    speechRate: 'normal',
  };
}

export function saveAccessibilitySettings(settings: AccessibilitySettings): void {
  try {
    localStorage.setItem(LS_ACCESSIBILITY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadAISettings(): AISettings {
  try {
    const raw = localStorage.getItem(LS_AI_SETTINGS);
    if (raw) {
      return {
        provider: 'prompt-only',
        apiKey: '',
        model: 'gemini-2.5-flash',
        ...JSON.parse(raw),
      };
    }
  } catch {
    // ignore
  }
  return {
    provider: 'prompt-only',
    apiKey: '',
    model: 'gemini-2.5-flash',
  };
}

export function saveAISettings(settings: AISettings): void {
  try {
    localStorage.setItem(LS_AI_SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function generateId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
