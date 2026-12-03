import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Send,
  Sparkles,
  Plus,
  Trash2,
  Wand2,
  BookOpenCheck,
  MessageSquareHeart,
  CheckCircle2,
  FilePlus2,
} from 'lucide-react';
import {
  AISettings,
  AuthorProfile,
  InterviewSession,
  MemoirChapter,
  MemoirProject,
  SpeechRate,
  VoiceStyle,
} from '../../types/memoir';
import {
  assembleLocalDraftFromInterview,
  buildCoachPrompt,
  buildDraftFromInterviewPrompt,
  buildInterviewFollowUpPrompt,
  callAI,
  CoachAction,
  getOfflineInterviewQuestion,
  hasLiveAI,
  VOICE_STYLE_DESCRIPTIONS,
} from '../../lib/aiService';
import { generateId } from '../../lib/storage';
import { DictationButton } from '../DictationButton';
import { ReadAloudButton } from '../ReadAloudButton';
import { PromptBridgeCard } from '../PromptBridgeCard';

/* -------------------------------------------------------------------------- */
/* Step 2.1: Voice & Tone Calibration                                         */
/* -------------------------------------------------------------------------- */

interface VoiceCalibrationStudioProps {
  profile: AuthorProfile;
  aiSettings: AISettings;
  onChangeProfile: (patch: Partial<AuthorProfile>) => void;
  onOpenAISetup: () => void;
}

export const VoiceCalibrationStudio: React.FC<VoiceCalibrationStudioProps> = ({
  profile,
  aiSettings,
  onChangeProfile,
  onOpenAISetup,
}) => {
  const [practiceMemory, setPracticeMemory] = useState(
    'Every Sunday afternoon my father sat on the front steps fixing bicycles for the neighborhood kids. He kept an old coffee tin full of rusty bolts and always whistled while he worked.'
  );
  const [voicePreview, setVoicePreview] = useState('');

  const coachPrompt = useMemo(
    () => buildCoachPrompt(profile, 'voice-test', 'Voice Practice', practiceMemory),
    [profile, practiceMemory]
  );

  return (
    <div className="space-y-6">
      <div className="card-surface p-6 space-y-4">
        <h3 className="text-xl font-bold">1. Pick Your Natural Storytelling Style</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {(Object.keys(VOICE_STYLE_DESCRIPTIONS) as VoiceStyle[]).map((styleKey) => {
            const info = VOICE_STYLE_DESCRIPTIONS[styleKey];
            const selected = profile.voiceStyle === styleKey;
            return (
              <button
                key={styleKey}
                type="button"
                onClick={() => onChangeProfile({ voiceStyle: styleKey })}
                className="text-left p-4 rounded-xl border-2 cursor-pointer transition-colors"
                style={{
                  borderColor: selected ? 'var(--brand-primary)' : 'var(--border-color)',
                  backgroundColor: selected ? 'var(--bg-accent-soft)' : 'var(--bg-surface)',
                }}
              >
                <div className="font-bold text-lg flex items-center justify-between">
                  <span>{info.label}</span>
                  {selected && (
                    <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: 'var(--brand-primary)' }} />
                  )}
                </div>
                <p className="text-sm mt-1 mb-0" style={{ color: 'var(--ink-secondary)' }}>
                  {info.shortDesc}
                </p>
              </button>
            );
          })}
        </div>

        <div className="pt-2 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="font-bold" htmlFor="voice-notes">
              2. Any personal instructions for your AI helper? (Optional)
            </label>
            <DictationButton
              compact
              label="Speak Note"
              onTranscript={(spoken) =>
                onChangeProfile({
                  voiceSampleNotes: profile.voiceSampleNotes
                    ? `${profile.voiceSampleNotes} ${spoken}`
                    : spoken,
                })
              }
            />
          </div>
          <textarea
            id="voice-notes"
            rows={2}
            value={profile.voiceSampleNotes}
            onChange={(e) => onChangeProfile({ voiceSampleNotes: e.target.value })}
            placeholder='e.g., "Keep sentences crisp and natural. Never use overly dramatic words like tapestry or symphony."'
            className="input-field"
          />
        </div>
      </div>

      {/* Try a 2-sentence voice test */}
      <div className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xl font-bold">3. Test Your Voice on a 2-Sentence Memory</h3>
          <DictationButton
            compact
            label="Speak a Memory"
            onTranscript={(spoken) => setPracticeMemory(spoken)}
          />
        </div>
        <textarea
          rows={3}
          value={practiceMemory}
          onChange={(e) => setPracticeMemory(e.target.value)}
          className="input-field"
        />

        <PromptBridgeCard
          title="See How AI Sounds in Your Chosen Style"
          description="Try this quick voice check — notice how AI keeps your real details while matching your tone."
          aiSettings={aiSettings}
          systemPrompt={coachPrompt.system}
          userPrompt={coachPrompt.user}
          copyablePrompt={coachPrompt.fullCopyPrompt}
          actionLabel="Test My Voice Now"
          applyLabel="Preview Voice Result"
          onResult={(reply) => setVoicePreview(reply)}
          onOpenAISetup={onOpenAISetup}
        />

        {voicePreview && (
          <div
            className="p-5 rounded-xl border-2 space-y-2"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--brand-primary)' }}
          >
            <div className="text-sm font-bold" style={{ color: 'var(--brand-primary)' }}>
              Sample in your “{VOICE_STYLE_DESCRIPTIONS[profile.voiceStyle].label}” style:
            </div>
            <p className="whitespace-pre-wrap m-0">{voicePreview}</p>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Step 2.2: AI Biographer Interviewer (Voice + Chat -> Chapter Draft!)       */
/* -------------------------------------------------------------------------- */

interface AIInterviewerStudioProps {
  project: MemoirProject;
  aiSettings: AISettings;
  speechRate: SpeechRate;
  onSaveInterview: (session: InterviewSession) => void;
  onCreateChapterFromDraft: (title: string, era: string, content: string, timelineId?: string) => void;
  onOpenAISetup: () => void;
}

export const AIInterviewerStudio: React.FC<AIInterviewerStudioProps> = ({
  project,
  aiSettings,
  speechRate,
  onSaveInterview,
  onCreateChapterFromDraft,
  onOpenAISetup,
}) => {
  const [activeInterviewId, setActiveInterviewId] = useState<string>(
    project.interviews[0]?.id || ''
  );
  const [customTopic, setCustomTopic] = useState('');
  const [answerDraft, setAnswerDraft] = useState('');
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chapterCreatedNotice, setChapterCreatedNotice] = useState<string | null>(null);
  const [showDraftBridge, setShowDraftBridge] = useState(false);
  const transcriptContainerRef = useRef<HTMLDivElement | null>(null);

  const activeInterview = project.interviews.find((i) => i.id === activeInterviewId) || null;
  const liveReady = hasLiveAI(aiSettings);

  useEffect(() => {
    const el = transcriptContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [activeInterview?.id, activeInterview?.messages.length]);

  const startInterview = (topic: string, linkedTimelineId?: string) => {
    const existing = project.interviews.find(
      (i) => i.topic.toLowerCase() === topic.toLowerCase()
    );
    if (existing) {
      setActiveInterviewId(existing.id);
      setChapterCreatedNotice(null);
      return;
    }

    const now = Date.now();
    const newSession: InterviewSession = {
      id: generateId('int'),
      topic,
      linkedTimelineId,
      createdAt: now,
      updatedAt: now,
      messages: [
        {
          id: generateId('msg'),
          role: 'ai',
          text: `I would love to hear the story behind "${topic}"! Start wherever feels natural — what is the very first moment or picture that comes to mind?`,
          timestamp: now,
        },
      ],
    };
    onSaveInterview(newSession);
    setActiveInterviewId(newSession.id);
    setCustomTopic('');
    setChapterCreatedNotice(null);
  };

  const handleSendAnswer = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeInterview || !answerDraft.trim() || thinking) return;

    const now = Date.now();
    const userMessage = {
      id: generateId('msg'),
      role: 'user' as const,
      text: answerDraft.trim(),
      timestamp: now,
    };

    const withUser: InterviewSession = {
      ...activeInterview,
      messages: [...activeInterview.messages, userMessage],
      updatedAt: now,
    };
    onSaveInterview(withUser);
    setAnswerDraft('');
    setError(null);
    setThinking(true);

    try {
      let nextQuestion: string;
      if (liveReady) {
        const prompt = buildInterviewFollowUpPrompt(
          project.profile,
          withUser.topic,
          withUser.messages
        );
        nextQuestion = await callAI(aiSettings, prompt.system, prompt.user);
      } else {
        const userTurns = withUser.messages.filter((m) => m.role === 'user').length;
        nextQuestion = getOfflineInterviewQuestion(userTurns);
      }

      const withAI: InterviewSession = {
        ...withUser,
        messages: [
          ...withUser.messages,
          {
            id: generateId('msg'),
            role: 'ai',
            text: nextQuestion,
            timestamp: Date.now(),
          },
        ],
        updatedAt: Date.now(),
      };
      onSaveInterview(withAI);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reach AI right now — using our built-in biographer question instead.'
      );
      const userTurns = withUser.messages.filter((m) => m.role === 'user').length;
      const fallbackQ = getOfflineInterviewQuestion(userTurns);
      onSaveInterview({
        ...withUser,
        messages: [
          ...withUser.messages,
          {
            id: generateId('msg'),
            role: 'ai',
            text: fallbackQ,
            timestamp: Date.now(),
          },
        ],
        updatedAt: Date.now(),
      });
    } finally {
      setThinking(false);
    }
  };

  const handleTurnIntoChapterInstant = async () => {
    if (!activeInterview) return;
    setError(null);
    const linkedTl = project.timeline.find((t) => t.id === activeInterview.linkedTimelineId);
    const eraLabel = linkedTl ? `${linkedTl.era} (${linkedTl.year})` : '';

    if (liveReady) {
      setThinking(true);
      try {
        const prompt = buildDraftFromInterviewPrompt(
          project.profile,
          activeInterview.topic,
          activeInterview.messages
        );
        const draft = await callAI(aiSettings, prompt.system, prompt.user);
        onCreateChapterFromDraft(activeInterview.topic, eraLabel, draft, activeInterview.linkedTimelineId);
        setChapterCreatedNotice(
          `Saved "${activeInterview.topic}" to your Chapter Studio! You can read and polish it in the next step.`
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not draft with AI.');
      } finally {
        setThinking(false);
      }
    } else {
      const localDraft = assembleLocalDraftFromInterview(
        activeInterview.topic,
        activeInterview.messages
      );
      onCreateChapterFromDraft(
        activeInterview.topic,
        eraLabel,
        localDraft,
        activeInterview.linkedTimelineId
      );
      setChapterCreatedNotice(
        `Saved your spoken story "${activeInterview.topic}" as a new chapter! You can also polish it with ChatGPT/Gemini using the Copy-Prompt card below.`
      );
    }
  };

  const draftPrompt = useMemo(() => {
    if (!activeInterview) return null;
    return buildDraftFromInterviewPrompt(
      project.profile,
      activeInterview.topic,
      activeInterview.messages
    );
  }, [activeInterview, project.profile]);

  const userAnswerCount =
    activeInterview?.messages.filter((m) => m.role === 'user').length || 0;

  return (
    <div className="space-y-6">
      {/* Pick a Story to Be Interviewed About */}
      <div className="card-surface p-5 space-y-4">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <MessageSquareHeart className="w-6 h-6" style={{ color: 'var(--brand-warm)' }} />
          <span>Choose a Memory to Talk About</span>
        </h3>

        {project.timeline.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-bold" style={{ color: 'var(--ink-secondary)' }}>
              From your Life Timeline (starred Anchor Stories first):
            </div>
            <div className="flex flex-wrap gap-2">
              {[...project.timeline]
                .sort((a, b) => Number(b.isAnchorStory) - Number(a.isAnchorStory))
                .map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => startInterview(ev.title, ev.id)}
                    className={
                      activeInterview?.topic === ev.title
                        ? 'btn-primary text-sm'
                        : 'btn-secondary text-sm'
                    }
                  >
                    {ev.isAnchorStory ? '★ ' : ''}
                    {ev.title}
                  </button>
                ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <input
            type="text"
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            placeholder="Or type any memory topic (e.g., My Wedding Day, Our Family Dog)…"
            className="input-field flex-1"
          />
          <button
            type="button"
            disabled={!customTopic.trim()}
            onClick={() => startInterview(customTopic.trim())}
            className="btn-primary shrink-0"
          >
            Start Interview
          </button>
        </div>
      </div>

      {/* Active Interview Conversation */}
      {activeInterview && (
        <div className="card-surface p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--border-color)' }}>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--brand-primary)' }}>
                Now Interviewing About
              </div>
              <h3 className="text-2xl font-bold m-0">{activeInterview.topic}</h3>
            </div>
            <span
              className="text-sm font-bold px-3 py-1 rounded-full"
              style={{ backgroundColor: 'var(--bg-accent-soft)', color: 'var(--brand-primary)' }}
            >
              {liveReady ? 'Live AI Biographer' : 'Built-In Guided Biographer'}
            </span>
          </div>

          <div ref={transcriptContainerRef} className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
            {activeInterview.messages.map((msg) => (
              <div
                key={msg.id}
                className={`p-4 rounded-2xl border ${
                  msg.role === 'ai' ? 'mr-0 sm:mr-10' : 'ml-0 sm:ml-10'
                }`}
                style={{
                  backgroundColor:
                    msg.role === 'ai' ? 'var(--bg-accent-soft)' : 'var(--bg-subtle)',
                  borderColor:
                    msg.role === 'ai' ? 'var(--brand-primary)' : 'var(--border-strong)',
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {msg.role === 'ai' ? 'Biographer Question' : 'Your Memory'}
                  </span>
                  {msg.role === 'ai' && (
                    <ReadAloudButton
                      compact
                      label="Hear Question"
                      text={msg.text}
                      speechRate={speechRate}
                    />
                  )}
                </div>
                <p className="m-0 whitespace-pre-wrap leading-relaxed">{msg.text}</p>
              </div>
            ))}
          </div>

          {error && (
            <div
              className="p-3 rounded-xl border text-sm"
              style={{ backgroundColor: 'var(--bg-warm-soft)', borderColor: 'var(--brand-warm)' }}
            >
              {error}
            </div>
          )}

          {/* Answer Input + Big Voice Button */}
          <form onSubmit={handleSendAnswer} className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-bold" htmlFor="interview-answer">
                Your Answer (speak naturally or type):
              </label>
              <DictationButton
                label="Speak My Answer"
                onTranscript={(spoken) =>
                  setAnswerDraft((prev) => (prev ? `${prev} ${spoken}` : spoken))
                }
              />
            </div>

            <textarea
              id="interview-answer"
              rows={3}
              value={answerDraft}
              onChange={(e) => setAnswerDraft(e.target.value)}
              placeholder="Talk or type as if you are chatting with a friend…"
              className="input-field"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={!answerDraft.trim() || thinking}
                className="btn-primary"
              >
                <Send className="w-5 h-5" />
                <span>{thinking ? 'Listening & thinking…' : 'Send Answer & Next Question'}</span>
              </button>

              {userAnswerCount >= 1 && (
                <button
                  type="button"
                  disabled={thinking}
                  onClick={handleTurnIntoChapterInstant}
                  className="btn-warm"
                >
                  <FilePlus2 className="w-5 h-5" />
                  <span>
                    {liveReady
                      ? 'Weave Interview into Chapter Draft (AI)'
                      : 'Save Answers as a Chapter Draft'}
                  </span>
                </button>
              )}
            </div>
          </form>

          {chapterCreatedNotice && (
            <div
              className="p-4 rounded-xl border-2 flex items-center gap-2 font-bold"
              style={{ backgroundColor: 'var(--bg-accent-soft)', borderColor: 'var(--brand-primary)' }}
            >
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{chapterCreatedNotice}</span>
            </div>
          )}

          {/* Optional Copy-Prompt bridge to weave interview with external ChatGPT/Gemini */}
          {userAnswerCount >= 1 && draftPrompt && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowDraftBridge((v) => !v)}
                className="text-sm font-bold underline bg-transparent border-0 cursor-pointer"
                style={{ color: 'var(--brand-primary)' }}
              >
                {showDraftBridge
                  ? 'Hide ChatGPT / Gemini Chapter-Weaving Prompt'
                  : 'Want ChatGPT, Gemini, or Claude to weave your answers into smooth paragraphs? Click here'}
              </button>

              {showDraftBridge && (
                <div className="mt-3">
                  <PromptBridgeCard
                    title="Weave My Interview into a Polished First Draft"
                    aiSettings={aiSettings}
                    systemPrompt={draftPrompt.system}
                    userPrompt={draftPrompt.user}
                    copyablePrompt={draftPrompt.fullCopyPrompt}
                    actionLabel="Weave Chapter Draft with Built-In AI"
                    applyLabel="Save Draft as New Chapter"
                    onResult={(reply) => {
                      const linkedTl = project.timeline.find(
                        (t) => t.id === activeInterview.linkedTimelineId
                      );
                      const eraLabel = linkedTl ? `${linkedTl.era} (${linkedTl.year})` : '';
                      onCreateChapterFromDraft(
                        activeInterview.topic,
                        eraLabel,
                        reply,
                        activeInterview.linkedTimelineId
                      );
                      setChapterCreatedNotice(
                        `New chapter "${activeInterview.topic}" created from your AI draft!`
                      );
                    }}
                    onOpenAISetup={onOpenAISetup}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Step 2.3 & 2.4 & Standalone Studio: Chapter Writing + AI Writing Coach     */
/* -------------------------------------------------------------------------- */

interface ChapterStudioProps {
  project: MemoirProject;
  aiSettings: AISettings;
  speechRate: SpeechRate;
  highlightCoach?: boolean;
  onAddChapter: (chapter: MemoirChapter) => void;
  onUpdateChapter: (id: string, patch: Partial<MemoirChapter>) => void;
  onDeleteChapter: (id: string) => void;
  onOpenAISetup: () => void;
}

export const ChapterStudio: React.FC<ChapterStudioProps> = ({
  project,
  aiSettings,
  speechRate,
  highlightCoach = false,
  onAddChapter,
  onUpdateChapter,
  onDeleteChapter,
  onOpenAISetup,
}) => {
  const sortedChapters = useMemo(
    () => [...project.chapters].sort((a, b) => a.order - b.order),
    [project.chapters]
  );
  const [selectedId, setSelectedId] = useState<string>(sortedChapters[0]?.id || '');
  const [coachAction, setCoachAction] = useState<CoachAction>(
    highlightCoach ? 'add-senses' : 'smooth-flow'
  );
  const [coachNotes, setCoachNotes] = useState<string>('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const activeChapter =
    sortedChapters.find((c) => c.id === selectedId) || sortedChapters[0] || null;

  const createBlankChapter = (presetTitle = '', presetEra = '', timelineId?: string) => {
    const newCh: MemoirChapter = {
      id: generateId('ch'),
      title: presetTitle || `Chapter ${project.chapters.length + 1}`,
      era: presetEra,
      summary: '',
      content: '',
      linkedTimelineId: timelineId,
      order: project.chapters.length,
      updatedAt: Date.now(),
      revisionChecklist: {
        checkedNamesAndDates: false,
        soundsLikeMyVoice: false,
        readAloudOnce: false,
        addedSensoryDetails: false,
      },
    };
    onAddChapter(newCh);
    setSelectedId(newCh.id);
    setConfirmDelete(false);
  };

  const wordCount = activeChapter
    ? activeChapter.content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  const coachPrompt = useMemo(() => {
    if (!activeChapter) return null;
    return buildCoachPrompt(
      project.profile,
      coachAction,
      activeChapter.title,
      activeChapter.content
    );
  }, [activeChapter, coachAction, project.profile]);

  return (
    <div className="space-y-6">
      {/* Chapter Selector Strip */}
      <div className="card-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl font-bold m-0">
            Your Memoir Chapters ({sortedChapters.length})
          </h3>
          <button
            type="button"
            onClick={() => createBlankChapter()}
            className="btn-primary text-sm"
          >
            <Plus className="w-5 h-5" />
            <span>New Blank Chapter</span>
          </button>
        </div>

        {sortedChapters.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {sortedChapters.map((ch, i) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setSelectedId(ch.id);
                  setCoachNotes('');
                  setConfirmDelete(false);
                }}
                className={
                  activeChapter?.id === ch.id
                    ? 'btn-primary text-sm'
                    : 'btn-secondary text-sm'
                }
              >
                <span>
                  {i + 1}. {ch.title || 'Untitled Chapter'}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Quick-create from unstarted timeline items */}
        {project.timeline.length > 0 && (
          <div className="pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
            <div className="text-xs font-bold uppercase tracking-wide mb-2" style={{ color: 'var(--ink-secondary)' }}>
              Start a chapter from your timeline:
            </div>
            <div className="flex flex-wrap gap-2">
              {project.timeline.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() =>
                    createBlankChapter(ev.title, `${ev.era} (${ev.year})`, ev.id)
                  }
                  className="text-xs px-3 py-1.5 rounded-full border cursor-pointer font-semibold"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  + {ev.title}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {!activeChapter ? (
        <div className="card-surface p-8 text-center space-y-4">
          <BookOpenCheck className="w-12 h-12 mx-auto" style={{ color: 'var(--brand-primary)' }} />
          <h3 className="text-2xl font-bold">Ready for Your First Chapter?</h3>
          <p style={{ color: 'var(--ink-secondary)' }}>
            Click “New Blank Chapter” above, or tap one of your timeline memories to begin writing
            or speaking your story.
          </p>
          <button
            type="button"
            onClick={() => createBlankChapter('My First Story')}
            className="btn-primary"
          >
            <Plus className="w-5 h-5" />
            <span>Create My First Chapter</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Chapter Editor */}
          <div className="card-surface p-6 space-y-5">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1" htmlFor="ch-title">
                  Chapter Title
                </label>
                <input
                  id="ch-title"
                  type="text"
                  value={activeChapter.title}
                  onChange={(e) =>
                    onUpdateChapter(activeChapter.id, { title: e.target.value })
                  }
                  className="input-field text-lg font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1" htmlFor="ch-era">
                  Era / Year (Optional)
                </label>
                <input
                  id="ch-era"
                  type="text"
                  value={activeChapter.era}
                  onChange={(e) =>
                    onUpdateChapter(activeChapter.id, { era: e.target.value })
                  }
                  placeholder="e.g., Summer of 1968"
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold mb-1" htmlFor="ch-summary">
                One-Sentence Subtitle / Summary (Optional)
              </label>
              <input
                id="ch-summary"
                type="text"
                value={activeChapter.summary}
                onChange={(e) =>
                  onUpdateChapter(activeChapter.id, { summary: e.target.value })
                }
                placeholder="e.g., Sticky fingers, radio baseball, and quiet lessons from Grandma."
                className="input-field"
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="font-bold" htmlFor="ch-body">
                  Your Story ({wordCount} words)
                </label>
                <div className="flex flex-wrap gap-2">
                  <DictationButton
                    compact
                    label="Speak to Add Text"
                    onTranscript={(spoken) =>
                      onUpdateChapter(activeChapter.id, {
                        content: activeChapter.content
                          ? `${activeChapter.content}\n\n${spoken}`
                          : spoken,
                      })
                    }
                  />
                  <ReadAloudButton
                    compact
                    label="Listen to Chapter"
                    text={`${activeChapter.title}. ${activeChapter.content}`}
                    speechRate={speechRate}
                  />
                </div>
              </div>

              <textarea
                id="ch-body"
                rows={12}
                value={activeChapter.content}
                onChange={(e) =>
                  onUpdateChapter(activeChapter.id, { content: e.target.value })
                }
                placeholder="Write or speak your story here. Don't worry about perfection — just tell it the way you remember it…"
                className="input-field leading-relaxed"
              />
            </div>

            <div className="flex justify-end pt-2">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="btn-secondary text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete This Chapter</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">Are you sure?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteChapter(activeChapter.id);
                      setConfirmDelete(false);
                    }}
                    className="btn-warm text-sm"
                  >
                    Yes, Delete Chapter
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="btn-secondary text-sm"
                  >
                    Keep It
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* AI Writing Coach Panel */}
          <div className="card-surface p-6 space-y-4">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Wand2 className="w-6 h-6" style={{ color: 'var(--brand-primary)' }} />
              <span>AI Writing Coach for “{activeChapter.title}”</span>
            </h3>
            <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
              Pick one coaching helper below. You always review AI’s suggestions before deciding
              what to keep.
            </p>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {(
                [
                  { id: 'add-senses', label: 'Where to Add Senses' },
                  { id: 'smooth-flow', label: 'Smooth Flow (Keep My Voice)' },
                  { id: 'stronger-opening', label: '3 Opening Ideas' },
                  { id: 'suggest-titles', label: 'Chapter Title Ideas' },
                ] as Array<{ id: CoachAction; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setCoachAction(item.id);
                    setCoachNotes('');
                  }}
                  className={
                    coachAction === item.id
                      ? 'btn-primary text-sm'
                      : 'btn-secondary text-sm'
                  }
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            {activeChapter.content.trim().length < 20 ? (
              <div
                className="p-4 rounded-xl border text-sm"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}
              >
                Add at least a few sentences to your chapter above first, then your AI Writing
                Coach will be ready to help!
              </div>
            ) : (
              coachPrompt && (
                <PromptBridgeCard
                  title={
                    coachAction === 'smooth-flow'
                      ? 'Lightly Polish Flow & Paragraphs'
                      : coachAction === 'add-senses'
                      ? 'Find Places to Add Sights, Sounds & Smells'
                      : coachAction === 'stronger-opening'
                      ? 'Brainstorm 3 Inviting Opening Paragraphs'
                      : 'Brainstorm Warm Chapter Titles'
                  }
                  aiSettings={aiSettings}
                  systemPrompt={coachPrompt.system}
                  userPrompt={coachPrompt.user}
                  copyablePrompt={coachPrompt.fullCopyPrompt}
                  actionLabel="Ask AI Writing Coach"
                  applyLabel={
                    coachAction === 'smooth-flow'
                      ? 'Replace Chapter Text with Polished Draft'
                      : 'Show Coaching Ideas Below'
                  }
                  onResult={(reply) => {
                    if (coachAction === 'smooth-flow') {
                      onUpdateChapter(activeChapter.id, { content: reply });
                      setCoachNotes('Applied the lightly polished draft to your chapter above!');
                    } else {
                      setCoachNotes(reply);
                    }
                  }}
                  onOpenAISetup={onOpenAISetup}
                />
              )
            )}

            {coachNotes && (
              <div
                className="p-5 rounded-xl border-2 space-y-2"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--brand-primary)',
                }}
              >
                <div className="text-sm font-bold" style={{ color: 'var(--brand-primary)' }}>
                  Coach Notes:
                </div>
                <div className="whitespace-pre-wrap">{coachNotes}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
