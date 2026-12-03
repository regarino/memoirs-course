import React, { useRef, useState } from 'react';
import {
  Upload,
  Image as ImageIcon,
  FileText,
  Mic,
  Square,
  Trash2,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Headphones,
  Plus,
} from 'lucide-react';
import {
  AISettings,
  KeepsakeItem,
  KeepsakeKind,
  MemoirChapter,
  MemoirProject,
  SpeechRate,
} from '../../types/memoir';
import { fileToDataUrl, generateId } from '../../lib/storage';
import { useAudioRecorder } from '../../lib/speech';
import { buildPhotoStoryPrompt } from '../../lib/aiService';
import { DictationButton } from '../DictationButton';
import { ReadAloudButton } from '../ReadAloudButton';
import { PromptBridgeCard } from '../PromptBridgeCard';

function detectKind(file: File): KeepsakeKind {
  if (file.type.startsWith('image/')) return 'photo';
  if (file.type.startsWith('audio/')) return 'audio';
  return 'document';
}

/* -------------------------------------------------------------------------- */
/* Step 3.1, 3.3 & Standalone Vault: Keepsake Upload & Chapter Placement      */
/* -------------------------------------------------------------------------- */

interface KeepsakeVaultStudioProps {
  keepsakes: KeepsakeItem[];
  chapters: MemoirChapter[];
  focusPlacement?: boolean;
  onAddKeepsake: (item: KeepsakeItem) => Promise<void>;
  onUpdateKeepsake: (id: string, patch: Partial<KeepsakeItem>) => Promise<void>;
  onDeleteKeepsake: (id: string) => Promise<void>;
}

export const KeepsakeVaultStudio: React.FC<KeepsakeVaultStudioProps> = ({
  keepsakes,
  chapters,
  focusPlacement = false,
  onAddKeepsake,
  onUpdateKeepsake,
  onDeleteKeepsake,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [filterKind, setFilterKind] = useState<'all' | KeepsakeKind>('all');
  const [uploading, setUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [voiceTitle, setVoiceTitle] = useState('');
  const { isRecording, seconds, error: recError, startRecording, stopRecording } =
    useAudioRecorder();

  const sortedChapters = [...chapters].sort((a, b) => a.order - b.order);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadNotice(null);
    let addedCount = 0;

    for (const file of Array.from(files)) {
      try {
        const dataUrl = await fileToDataUrl(file);
        const kind = detectKind(file);
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        const item: KeepsakeItem = {
          id: generateId('ks'),
          kind,
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          dataUrl,
          caption: cleanName,
          year: '',
          people: '',
          storyNote: '',
          linkedChapterId: null,
          createdAt: Date.now() + addedCount,
        };
        await onAddKeepsake(item);
        addedCount++;
      } catch (err) {
        console.error('Upload failed:', err);
      }
    }

    setUploading(false);
    if (addedCount > 0) {
      setUploadNotice(
        `Safely stored ${addedCount} new ${addedCount === 1 ? 'keepsake' : 'keepsakes'} in your private vault!`
      );
    }
  };

  const handleStopAndSaveAudio = async () => {
    const result = await stopRecording();
    if (!result) return;
    const item: KeepsakeItem = {
      id: generateId('ks'),
      kind: 'audio',
      name: `voice-memory-${new Date().toISOString().slice(0, 10)}.webm`,
      mimeType: result.mimeType,
      dataUrl: result.dataUrl,
      caption: voiceTitle.trim() || `Spoken Memory (${new Date().toLocaleDateString()})`,
      year: String(new Date().getFullYear()),
      people: '',
      storyNote: 'Recorded directly in my own voice.',
      linkedChapterId: null,
      createdAt: Date.now(),
    };
    await onAddKeepsake(item);
    setVoiceTitle('');
    setUploadNotice('Saved your spoken voice keepsake in the vault!');
  };

  const visibleKeepsakes =
    filterKind === 'all' ? keepsakes : keepsakes.filter((k) => k.kind === filterKind);

  return (
    <div className="space-y-6">
      {!focusPlacement && (
        <div className="grid md:grid-cols-2 gap-4">
          {/* Upload Photos / Documents / Audio */}
          <div
            className="card-surface p-6 flex flex-col justify-between gap-4 border-dashed border-2"
            style={{ borderColor: 'var(--brand-primary)' }}
          >
            <div className="space-y-2">
              <h3 className="text-xl font-bold flex items-center gap-2 m-0">
                <Upload className="w-6 h-6" style={{ color: 'var(--brand-primary)' }} />
                <span>Upload Photos, Letters & Files</span>
              </h3>
              <p className="text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
                Select one or more photos (JPG, PNG), scanned letters/recipes (PDF or image), or
                audio recordings from your device. Everything stays private on this computer.
              </p>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,application/pdf,audio/*,.doc,.docx,.txt"
                onChange={(e) => {
                  void handleFiles(e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="btn-primary w-full"
              >
                <Upload className="w-5 h-5" />
                <span>{uploading ? 'Saving safely…' : 'Choose Files from My Device'}</span>
              </button>
            </div>
          </div>

          {/* Record a Voice Keepsake */}
          <div className="card-surface p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h3 className="text-xl font-bold flex items-center gap-2 m-0">
                <Headphones className="w-6 h-6" style={{ color: 'var(--brand-warm)' }} />
                <span>Record a Voice Keepsake</span>
              </h3>
              <p className="text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
                Record a short story, laugh, or family message in your own voice so loved ones can
                hear you years from now.
              </p>
              <input
                type="text"
                value={voiceTitle}
                onChange={(e) => setVoiceTitle(e.target.value)}
                placeholder="Optional title (e.g., A Message for My Grandkids)"
                className="input-field text-sm mt-2"
              />
            </div>

            <div className="space-y-2">
              {!isRecording ? (
                <button type="button" onClick={startRecording} className="btn-warm w-full">
                  <Mic className="w-5 h-5" />
                  <span>Start Voice Recording</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopAndSaveAudio}
                  className="btn-warm mic-recording w-full"
                >
                  <Square className="w-5 h-5" />
                  <span>
                    Stop & Save Recording ({Math.floor(seconds / 60)}:
                    {String(seconds % 60).padStart(2, '0')})
                  </span>
                </button>
              )}
              {recError && (
                <p className="text-xs font-medium m-0" style={{ color: 'var(--brand-warm)' }}>
                  {recError}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {uploadNotice && (
        <div
          className="p-4 rounded-xl border-2 flex items-center gap-2 font-bold"
          style={{ backgroundColor: 'var(--bg-accent-soft)', borderColor: 'var(--brand-primary)' }}
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{uploadNotice}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-bold m-0">
          Your Keepsake Vault ({keepsakes.length}{' '}
          {keepsakes.length === 1 ? 'item' : 'items'})
        </h3>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'photo', label: 'Photos' },
              { id: 'document', label: 'Documents' },
              { id: 'audio', label: 'Voice / Audio' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterKind(tab.id)}
              className={
                filterKind === tab.id
                  ? 'btn-primary text-sm px-3 min-h-[42px]'
                  : 'btn-secondary text-sm px-3 min-h-[42px]'
              }
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {visibleKeepsakes.length === 0 ? (
        <div
          className="p-8 rounded-2xl border-2 border-dashed text-center space-y-2"
          style={{ borderColor: 'var(--border-strong)', color: 'var(--ink-secondary)' }}
        >
          <ImageIcon className="w-10 h-10 mx-auto opacity-70" />
          <p className="font-bold m-0">No keepsakes in this view yet.</p>
          <p className="text-sm m-0">
            Upload a favorite family photo, scanned letter, or voice recording above!
          </p>
        </div>
      ) : (
        <div className="grid gap-5">
          {visibleKeepsakes.map((item) => (
            <div
              key={item.id}
              className="card-surface p-5 grid md:grid-cols-12 gap-5 items-start"
            >
              {/* Visual Preview */}
              <div className="md:col-span-4 space-y-2">
                {item.kind === 'photo' ? (
                  <img
                    src={item.dataUrl}
                    alt={item.caption || item.name}
                    className="w-full max-h-60 object-cover rounded-xl border"
                    style={{ borderColor: 'var(--border-color)' }}
                  />
                ) : item.kind === 'audio' ? (
                  <div
                    className="p-5 rounded-xl border text-center space-y-3"
                    style={{ backgroundColor: 'var(--bg-warm-soft)', borderColor: 'var(--border-color)' }}
                  >
                    <Headphones className="w-10 h-10 mx-auto" style={{ color: 'var(--brand-warm)' }} />
                    <div className="text-sm font-bold">{item.caption || item.name}</div>
                    <audio controls src={item.dataUrl} className="w-full" />
                  </div>
                ) : (
                  <div
                    className="p-5 rounded-xl border text-center space-y-3"
                    style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}
                  >
                    <FileText className="w-10 h-10 mx-auto" style={{ color: 'var(--brand-primary)' }} />
                    <div className="text-sm font-bold break-all">{item.name}</div>
                    <a
                      href={item.dataUrl}
                      download={item.name}
                      className="btn-secondary text-xs min-h-[38px] no-underline"
                    >
                      Open / Download File
                    </a>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => void onDeleteKeepsake(item.id)}
                  className="btn-secondary text-xs w-full min-h-[40px]"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Remove from Vault</span>
                </button>
              </div>

              {/* Editable Details & Chapter Assignment */}
              <div className="md:col-span-8 space-y-3">
                <div className="grid sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-bold mb-1">
                      Title / Book Caption
                    </label>
                    <input
                      type="text"
                      value={item.caption}
                      onChange={(e) =>
                        void onUpdateKeepsake(item.id, { caption: e.target.value })
                      }
                      placeholder="e.g., Sunday picnic at Lakeview Park"
                      className="input-field text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-1">Year (Approx.)</label>
                    <input
                      type="text"
                      value={item.year}
                      onChange={(e) =>
                        void onUpdateKeepsake(item.id, { year: e.target.value })
                      }
                      placeholder="e.g., 1966"
                      className="input-field text-sm"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold mb-1">People Pictured / Involved</label>
                    <input
                      type="text"
                      value={item.people}
                      onChange={(e) =>
                        void onUpdateKeepsake(item.id, { people: e.target.value })
                      }
                      placeholder="e.g., Mom, Uncle Pete, and me"
                      className="input-field text-sm"
                    />
                  </div>
                  <div>
                    <label
                      className="block text-sm font-bold mb-1"
                      style={{ color: focusPlacement ? 'var(--brand-primary)' : undefined }}
                    >
                      Where should this appear in your book?
                    </label>
                    <select
                      value={item.linkedChapterId || ''}
                      onChange={(e) =>
                        void onUpdateKeepsake(item.id, {
                          linkedChapterId: e.target.value || null,
                        })
                      }
                      className="input-field text-sm"
                    >
                      <option value="">Keepsake Photo Gallery (End of Book)</option>
                      {sortedChapters.map((ch, idx) => (
                        <option key={ch.id} value={ch.id}>
                          Chapter {idx + 1}: {ch.title || 'Untitled'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-sm font-bold">Behind-the-Scenes Story Note</label>
                    <DictationButton
                      compact
                      label="Speak Note"
                      onTranscript={(spoken) =>
                        void onUpdateKeepsake(item.id, {
                          storyNote: item.storyNote ? `${item.storyNote} ${spoken}` : spoken,
                        })
                      }
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={item.storyNote}
                    onChange={(e) =>
                      void onUpdateKeepsake(item.id, { storyNote: e.target.value })
                    }
                    placeholder="What happened right before or after this picture was taken?"
                    className="input-field text-sm"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Step 3.2: Photo Storytelling Studio                                        */
/* -------------------------------------------------------------------------- */

interface PhotoStorytellingStudioProps {
  project: MemoirProject;
  keepsakes: KeepsakeItem[];
  aiSettings: AISettings;
  onUpdateKeepsake: (id: string, patch: Partial<KeepsakeItem>) => Promise<void>;
  onAppendToChapter: (chapterId: string, extraParagraph: string) => void;
  onOpenAISetup: () => void;
}

export const PhotoStorytellingStudio: React.FC<PhotoStorytellingStudioProps> = ({
  project,
  keepsakes,
  aiSettings,
  onUpdateKeepsake,
  onAppendToChapter,
  onOpenAISetup,
}) => {
  const photos = keepsakes.filter((k) => k.kind === 'photo');
  const [selectedId, setSelectedId] = useState<string>(photos[0]?.id || '');
  const [aiIdeas, setAiIdeas] = useState('');
  const [photoStoryDraft, setPhotoStoryDraft] = useState('');
  const [targetChapterId, setTargetChapterId] = useState<string>(
    project.chapters[0]?.id || ''
  );
  const [appendedNotice, setAppendedNotice] = useState(false);

  const selectedPhoto = photos.find((p) => p.id === selectedId) || photos[0] || null;

  if (!selectedPhoto) {
    return (
      <div className="card-surface p-8 text-center space-y-3">
        <ImageIcon className="w-12 h-12 mx-auto" style={{ color: 'var(--brand-primary)' }} />
        <h3 className="text-xl font-bold">Upload a Photo First</h3>
        <p style={{ color: 'var(--ink-secondary)' }}>
          Go back one step to your Keepsake Vault and upload at least one photograph — then come
          right back here to bring its story to life!
        </p>
      </div>
    );
  }

  const prompt = buildPhotoStoryPrompt(
    project.profile,
    selectedPhoto.caption,
    selectedPhoto.year,
    selectedPhoto.people,
    selectedPhoto.storyNote
  );

  return (
    <div className="space-y-6">
      {/* Photo Picker */}
      <div className="card-surface p-5 space-y-3">
        <h3 className="text-lg font-bold m-0">1. Pick a Photo to Explore</h3>
        <div className="flex flex-wrap gap-3">
          {photos.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedId(p.id);
                setAiIdeas('');
                setAppendedNotice(false);
              }}
              className="p-2 rounded-xl border-2 text-left cursor-pointer w-44"
              style={{
                borderColor:
                  selectedPhoto.id === p.id ? 'var(--brand-primary)' : 'var(--border-color)',
                backgroundColor:
                  selectedPhoto.id === p.id ? 'var(--bg-accent-soft)' : 'var(--bg-surface)',
              }}
            >
              <img
                src={p.dataUrl}
                alt={p.caption || p.name}
                className="w-full h-24 object-cover rounded-lg mb-1.5"
              />
              <div className="text-xs font-bold truncate">{p.caption || p.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Photo Details + AI Helper */}
      <div className="card-surface p-6 grid md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-5">
          <img
            src={selectedPhoto.dataUrl}
            alt={selectedPhoto.caption}
            className="w-full rounded-xl border"
            style={{ borderColor: 'var(--border-color)' }}
          />
          <div className="mt-3 space-y-2">
            <label className="block text-sm font-bold">Caption</label>
            <input
              type="text"
              value={selectedPhoto.caption}
              onChange={(e) =>
                void onUpdateKeepsake(selectedPhoto.id, { caption: e.target.value })
              }
              className="input-field text-sm"
            />
          </div>
        </div>

        <div className="md:col-span-7 space-y-4">
          <PromptBridgeCard
            title="AI Photo Storyteller & Caption Helper"
            description="Get two warm book-ready captions plus three memory questions about this picture."
            aiSettings={aiSettings}
            systemPrompt={prompt.system}
            userPrompt={prompt.user}
            copyablePrompt={prompt.fullCopyPrompt}
            imageDataUrl={
              selectedPhoto.mimeType.startsWith('image/') &&
              !selectedPhoto.mimeType.includes('svg')
                ? selectedPhoto.dataUrl
                : undefined
            }
            actionLabel="Ask AI About This Photo"
            applyLabel="Show Photo Ideas Below"
            onResult={(reply) => setAiIdeas(reply)}
            onOpenAISetup={onOpenAISetup}
          />

          {aiIdeas && (
            <div
              className="p-4 rounded-xl border-2 whitespace-pre-wrap text-sm"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--brand-primary)',
              }}
            >
              <div className="font-bold mb-1 flex items-center gap-1.5" style={{ color: 'var(--brand-primary)' }}>
                <Sparkles className="w-4 h-4" />
                <span>Caption & Memory Ideas:</span>
              </div>
              {aiIdeas}
            </div>
          )}

          {/* Quick write a paragraph inspired by this photo */}
          <div className="pt-2 border-t space-y-3" style={{ borderColor: 'var(--border-color)' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-bold">Jot or Speak a Memory Sparked by This Photo</label>
              <DictationButton
                compact
                label="Speak Memory"
                onTranscript={(spoken) =>
                  setPhotoStoryDraft((prev) => (prev ? `${prev} ${spoken}` : spoken))
                }
              />
            </div>
            <textarea
              rows={3}
              value={photoStoryDraft}
              onChange={(e) => setPhotoStoryDraft(e.target.value)}
              placeholder="Write or speak a few sentences inspired by looking at this photograph…"
              className="input-field"
            />

            {project.chapters.length > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={targetChapterId}
                  onChange={(e) => setTargetChapterId(e.target.value)}
                  className="input-field w-auto flex-1 text-sm"
                >
                  {project.chapters.map((c, idx) => (
                    <option key={c.id} value={c.id}>
                      Add to Chapter {idx + 1}: {c.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!photoStoryDraft.trim() || !targetChapterId}
                  onClick={() => {
                    onAppendToChapter(targetChapterId, photoStoryDraft.trim());
                    setPhotoStoryDraft('');
                    setAppendedNotice(true);
                  }}
                  className="btn-primary text-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Paragraph to Chapter</span>
                </button>
              </div>
            )}

            {appendedNotice && (
              <p className="text-sm font-bold m-0" style={{ color: 'var(--brand-primary)' }}>
                ✓ Added your photo memory right into that chapter!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Step 3.4: Listen & Polish Studio                                           */
/* -------------------------------------------------------------------------- */

interface PolishReadAloudStudioProps {
  chapters: MemoirChapter[];
  speechRate: SpeechRate;
  onUpdateChapter: (id: string, patch: Partial<MemoirChapter>) => void;
}

export const PolishReadAloudStudio: React.FC<PolishReadAloudStudioProps> = ({
  chapters,
  speechRate,
  onUpdateChapter,
}) => {
  const sorted = [...chapters].sort((a, b) => a.order - b.order);

  if (sorted.length === 0) {
    return (
      <div className="card-surface p-8 text-center space-y-2">
        <BookOpen className="w-10 h-10 mx-auto" style={{ color: 'var(--brand-primary)' }} />
        <h3 className="text-xl font-bold">No Chapters Yet</h3>
        <p style={{ color: 'var(--ink-secondary)' }}>
          Create at least one chapter in Session 2 or “My Chapters,” then come back here to listen
          and polish!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {sorted.map((ch, idx) => {
        const cl = ch.revisionChecklist;
        const doneCount = [
          cl.checkedNamesAndDates,
          cl.soundsLikeMyVoice,
          cl.readAloudOnce,
          cl.addedSensoryDetails,
        ].filter(Boolean).length;

        return (
          <div key={ch.id} className="card-surface p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--brand-primary)' }}>
                  Chapter {idx + 1} &middot; {doneCount} of 4 Polish Checks Done
                </div>
                <h3 className="text-2xl font-bold m-0">{ch.title}</h3>
              </div>
              <ReadAloudButton
                label="Read This Chapter Aloud"
                text={`${ch.title}. ${ch.content}`}
                speechRate={speechRate}
              />
            </div>

            <textarea
              rows={7}
              value={ch.content}
              onChange={(e) => onUpdateChapter(ch.id, { content: e.target.value })}
              className="input-field leading-relaxed"
            />

            <div className="grid sm:grid-cols-2 gap-2.5 pt-2">
              {(
                [
                  {
                    key: 'readAloudOnce',
                    label: 'I listened to this chapter read aloud',
                  },
                  {
                    key: 'soundsLikeMyVoice',
                    label: 'It sounds genuinely like me (no stiff AI phrases)',
                  },
                  {
                    key: 'checkedNamesAndDates',
                    label: 'I checked family names, towns, and years',
                  },
                  {
                    key: 'addedSensoryDetails',
                    label: 'It includes at least one vivid sight, sound, or smell',
                  },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex items-center gap-3 p-3 rounded-xl border cursor-pointer"
                  style={{
                    backgroundColor: cl[item.key] ? 'var(--bg-accent-soft)' : 'var(--bg-subtle)',
                    borderColor: cl[item.key] ? 'var(--brand-primary)' : 'var(--border-color)',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={cl[item.key]}
                    onChange={(e) =>
                      onUpdateChapter(ch.id, {
                        revisionChecklist: { ...cl, [item.key]: e.target.checked },
                      })
                    }
                    className="w-5 h-5 accent-[#245143]"
                  />
                  <span className="text-sm font-semibold">{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
