import React, { useState } from 'react';
import {
  CheckCircle2,
  Star,
  Plus,
  Trash2,
  Sparkles,
  Settings,
  BookOpen,
  Lightbulb,
} from 'lucide-react';
import {
  AISettings,
  AuthorProfile,
  LifeEra,
  MemoirProject,
  TimelineEvent,
} from '../../types/memoir';
import { generateId } from '../../lib/storage';
import { buildMemorySparksPrompt, buildOfflineSparks, hasLiveAI } from '../../lib/aiService';
import { DictationButton } from '../DictationButton';
import { PromptBridgeCard } from '../PromptBridgeCard';

const LIFE_ERAS: LifeEra[] = [
  'Childhood & Roots',
  'Teen & Coming of Age',
  'Young Adulthood',
  'Family & Career',
  'Turning Points',
  'Later Chapters & Wisdom',
];

const AUDIENCE_CHIPS = [
  'My children and grandchildren',
  'My whole extended family',
  'Close friends and loved ones',
  'Future generations I haven’t met yet',
];

const TIMELINE_QUICK_STARTERS = [
  { era: 'Childhood & Roots' as LifeEra, title: 'The house or neighborhood I grew up in' },
  { era: 'Childhood & Roots' as LifeEra, title: 'A grandparent or relative who shaped me' },
  { era: 'Teen & Coming of Age' as LifeEra, title: 'My very first job or paycheck' },
  { era: 'Young Adulthood' as LifeEra, title: 'A big move, adventure, or road trip' },
  { era: 'Family & Career' as LifeEra, title: 'A proud moment or favorite family tradition' },
  { era: 'Later Chapters & Wisdom' as LifeEra, title: 'A life lesson I want my family to remember' },
];

/* -------------------------------------------------------------------------- */
/* Step 1.1: Welcome & AI Basics Interactive Warm-Up                          */
/* -------------------------------------------------------------------------- */

interface WelcomeBasicsStudioProps {
  aiSettings: AISettings;
  onOpenAISetup: () => void;
  onLoadSample: () => Promise<void>;
}

export const WelcomeBasicsStudio: React.FC<WelcomeBasicsStudioProps> = ({
  aiSettings,
  onOpenAISetup,
  onLoadSample,
}) => {
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [sampleLoaded, setSampleLoaded] = useState(false);

  const questions = [
    {
      q: 'If I forget a date or detail, should I let AI invent a nice-sounding detail to fill it in?',
      correct: false,
      feedback:
        'Exactly right! A memoir is YOUR true story. If you only remember "around 1965," write "around 1965" — honesty is what makes your memoir priceless.',
    },
    {
      q: 'Can I speak my stories out loud instead of typing everything?',
      correct: true,
      feedback:
        'Yes! Almost every writing box in this course has a Microphone button so you can talk naturally like telling a friend over coffee.',
    },
    {
      q: 'Do I have to pay for a special AI account to finish this course?',
      correct: false,
      feedback:
        'Not at all! You can use our built-in Guided Interviewer and one-click Copy-and-Paste prompts with any free AI tool, or connect an optional Gemini/OpenAI key anytime.',
    },
  ];

  const live = hasLiveAI(aiSettings);

  return (
    <div className="space-y-6">
      {/* AI Mode Status Card */}
      <div
        className="p-5 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--bg-accent-soft)',
          borderColor: 'var(--brand-primary)',
        }}
      >
        <div>
          <div className="text-sm font-bold uppercase tracking-wide" style={{ color: 'var(--brand-primary)' }}>
            Your AI Setup Right Now
          </div>
          <div className="text-lg font-bold mt-0.5">
            {live
              ? `Connected to Built-In ${aiSettings.provider === 'gemini' ? 'Google Gemini' : 'OpenAI'}`
              : 'Copy-and-Paste & Guided Mode (Ready to Go!)'}
          </div>
          <p className="text-sm mt-1" style={{ color: 'var(--ink-secondary)' }}>
            {live
              ? 'AI will respond directly inside every lesson and interview.'
              : 'No setup required to start. If you have a Gemini or OpenAI API key, you can connect it anytime.'}
          </p>
        </div>
        <button type="button" onClick={onOpenAISetup} className="btn-secondary shrink-0">
          <Settings className="w-5 h-5" />
          <span>Choose AI Mode</span>
        </button>
      </div>

      {/* Quick Warm-Up Check-in */}
      <div className="card-surface p-5 space-y-4">
        <h3 className="text-xl font-bold">Quick 1-Minute Warm-Up Check</h3>
        <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
          Tap True or False on these three quick questions to see how we partner with AI:
        </p>
        <div className="space-y-4">
          {questions.map((item, idx) => {
            const chosen = answers[idx];
            const hasAnswered = chosen !== undefined;
            const isCorrect = chosen === item.correct;
            return (
              <div
                key={idx}
                className="p-4 rounded-xl border space-y-3"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}
              >
                <div className="font-bold">
                  {idx + 1}. {item.q}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [idx]: true }))}
                    className={chosen === true ? 'btn-primary' : 'btn-secondary'}
                  >
                    True
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [idx]: false }))}
                    className={chosen === false ? 'btn-primary' : 'btn-secondary'}
                  >
                    False
                  </button>
                </div>
                {hasAnswered && (
                  <div
                    className="p-3 rounded-lg text-sm font-medium flex items-start gap-2"
                    style={{
                      backgroundColor: isCorrect ? 'var(--bg-accent-soft)' : 'var(--bg-warm-soft)',
                    }}
                  >
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>
                      {isCorrect ? item.feedback : `Good guess! Actually, the answer is ${item.correct ? 'True' : 'False'}. ${item.feedback}`}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Optional Sample Explorer */}
      <div
        className="p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}
      >
        <div>
          <div className="font-bold">Curious what a finished memoir looks like?</div>
          <p className="text-sm mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
            You can load Maggie Holloway’s sample memoir to see real chapters and photos, and switch
            back to a blank workspace anytime via Backup / Export.
          </p>
        </div>
        <button
          type="button"
          onClick={async () => {
            await onLoadSample();
            setSampleLoaded(true);
          }}
          className="btn-secondary shrink-0"
        >
          <BookOpen className="w-5 h-5" />
          <span>{sampleLoaded ? 'Sample Loaded!' : 'Peek at Sample Memoir'}</span>
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Step 1.2: Memoir Heart, Audience & Profile                                 */
/* -------------------------------------------------------------------------- */

interface ProfileFocusStudioProps {
  profile: AuthorProfile;
  onChangeProfile: (patch: Partial<AuthorProfile>) => void;
}

export const ProfileFocusStudio: React.FC<ProfileFocusStudioProps> = ({
  profile,
  onChangeProfile,
}) => {
  return (
    <div className="card-surface p-6 space-y-5">
      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className="block font-bold mb-1.5" htmlFor="author-name">
            Your Name (as you want it on the cover)
          </label>
          <input
            id="author-name"
            type="text"
            value={profile.authorName}
            onChange={(e) => onChangeProfile({ authorName: e.target.value })}
            placeholder="e.g., Robert 'Bob' Jenkins"
            className="input-field"
          />
        </div>

        <div>
          <label className="block font-bold mb-1.5" htmlFor="birth-year">
            Birth Year or Decade (helps AI suggest era memories)
          </label>
          <input
            id="birth-year"
            type="text"
            value={profile.birthYear}
            onChange={(e) => onChangeProfile({ birthYear: e.target.value })}
            placeholder="e.g., 1948 or late 1950s"
            className="input-field"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className="block font-bold mb-1.5" htmlFor="hometown">
            Hometown or Where You Grew Up
          </label>
          <input
            id="hometown"
            type="text"
            value={profile.hometown}
            onChange={(e) => onChangeProfile({ hometown: e.target.value })}
            placeholder="e.g., Pittsburgh, Pennsylvania"
            className="input-field"
          />
        </div>

        <div>
          <label className="block font-bold mb-1.5" htmlFor="memoir-title">
            Working Memoir Title (you can change this anytime!)
          </label>
          <input
            id="memoir-title"
            type="text"
            value={profile.memoirTitle}
            onChange={(e) => onChangeProfile({ memoirTitle: e.target.value })}
            placeholder="e.g., Porch Lights & Sunday Dinners"
            className="input-field"
          />
        </div>
      </div>

      <div>
        <label className="block font-bold mb-1.5" htmlFor="memoir-audience">
          Who are you writing these stories for?
        </label>
        <div className="flex flex-wrap gap-2 mb-2.5">
          {AUDIENCE_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => onChangeProfile({ audience: chip })}
              className="text-sm px-3 py-1.5 rounded-full border font-semibold cursor-pointer"
              style={{
                backgroundColor:
                  profile.audience === chip ? 'var(--brand-primary)' : 'var(--bg-subtle)',
                color: profile.audience === chip ? '#ffffff' : 'var(--ink-primary)',
                borderColor: 'var(--border-strong)',
              }}
            >
              {chip}
            </button>
          ))}
        </div>
        <input
          id="memoir-audience"
          type="text"
          value={profile.audience}
          onChange={(e) => onChangeProfile({ audience: e.target.value })}
          className="input-field"
        />
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="font-bold" htmlFor="memoir-focus">
            What kinds of stories or lessons do you most want to capture?
          </label>
          <DictationButton
            compact
            label="Speak Answer"
            onTranscript={(spoken) =>
              onChangeProfile({
                memoirFocus: profile.memoirFocus
                  ? `${profile.memoirFocus} ${spoken}`
                  : spoken,
              })
            }
          />
        </div>
        <textarea
          id="memoir-focus"
          rows={3}
          value={profile.memoirFocus}
          onChange={(e) => onChangeProfile({ memoirFocus: e.target.value })}
          placeholder="e.g., Growing up with four sisters, my career as a nurse, funny road trips, and what marriage taught me..."
          className="input-field"
        />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Step 1.3: Interactive Life Timeline Builder                                */
/* -------------------------------------------------------------------------- */

interface TimelineBuilderStudioProps {
  timeline: TimelineEvent[];
  onAddEvent: (event: TimelineEvent) => void;
  onUpdateEvent: (id: string, patch: Partial<TimelineEvent>) => void;
  onDeleteEvent: (id: string) => void;
}

export const TimelineBuilderStudio: React.FC<TimelineBuilderStudioProps> = ({
  timeline,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
}) => {
  const [year, setYear] = useState('');
  const [era, setEra] = useState<LifeEra>('Childhood & Roots');
  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('');
  const [people, setPeople] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddEvent({
      id: generateId('tl'),
      year: year.trim() || era,
      era,
      title: title.trim(),
      place: place.trim(),
      people: people.trim(),
      notes: notes.trim(),
      isAnchorStory: timeline.length < 3,
    });
    setYear('');
    setTitle('');
    setPlace('');
    setPeople('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Add Milestone Form */}
      <form onSubmit={handleSubmit} className="card-surface p-6 space-y-4">
        <h3 className="text-xl font-bold">Add a Memory Milestone</h3>

        {/* Quick Idea Chips */}
        <div>
          <div className="text-sm font-bold mb-2" style={{ color: 'var(--ink-secondary)' }}>
            Need an idea? Tap one to pre-fill a title:
          </div>
          <div className="flex flex-wrap gap-2">
            {TIMELINE_QUICK_STARTERS.map((starter) => (
              <button
                key={starter.title}
                type="button"
                onClick={() => {
                  setEra(starter.era);
                  setTitle(starter.title);
                }}
                className="text-sm px-3 py-1.5 rounded-full border cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              >
                + {starter.title}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-bold mb-1" htmlFor="tl-year">
              Approximate Year
            </label>
            <input
              id="tl-year"
              type="text"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="e.g., 1964 or Early 70s"
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-bold mb-1" htmlFor="tl-era">
              Life Era
            </label>
            <select
              id="tl-era"
              value={era}
              onChange={(e) => setEra(e.target.value as LifeEra)}
              className="input-field"
            >
              {LIFE_ERAS.map((eName) => (
                <option key={eName} value={eName}>
                  {eName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block font-bold mb-1" htmlFor="tl-title">
            Short Memory Title *
          </label>
          <input
            id="tl-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Learning to Drive Dad’s Pickup Truck"
            className="input-field"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold mb-1" htmlFor="tl-place">
              Where did it happen? (Optional)
            </label>
            <input
              id="tl-place"
              type="text"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              placeholder="e.g., Grandpa’s farm outside Toledo"
              className="input-field"
            />
          </div>
          <div>
            <label className="block font-bold mb-1" htmlFor="tl-people">
              Who was there? (Optional)
            </label>
            <input
              id="tl-people"
              type="text"
              value={people}
              onChange={(e) => setPeople(e.target.value)}
              placeholder="e.g., Dad and my cousin Helen"
              className="input-field"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="font-bold" htmlFor="tl-notes">
              A few quick reminder words (Optional)
            </label>
            <DictationButton
              compact
              label="Speak Note"
              onTranscript={(spoken) => setNotes((prev) => (prev ? `${prev} ${spoken}` : spoken))}
            />
          </div>
          <textarea
            id="tl-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Just a phrase or two to jog your memory later…"
            className="input-field"
          />
        </div>

        <button type="submit" className="btn-primary">
          <Plus className="w-5 h-5" />
          <span>Add Milestone to My Timeline</span>
        </button>
      </form>

      {/* Saved Timeline List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold">
            Your Life Timeline ({timeline.length}{' '}
            {timeline.length === 1 ? 'milestone' : 'milestones'})
          </h3>
          <span className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
            Star your favorite 3–4 Anchor Stories
          </span>
        </div>

        {timeline.length === 0 ? (
          <div
            className="p-6 rounded-2xl border-2 border-dashed text-center"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--ink-secondary)' }}
          >
            Your timeline is ready for its first memory! Add a milestone above to begin.
          </div>
        ) : (
          <div className="space-y-3">
            {timeline.map((item) => (
              <div
                key={item.id}
                className="card-surface p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                style={{
                  borderColor: item.isAnchorStory ? 'var(--brand-warm)' : 'var(--border-color)',
                }}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="text-xs font-bold px-2.5 py-1 rounded-full"
                      style={{
                        backgroundColor: 'var(--bg-accent-soft)',
                        color: 'var(--brand-primary)',
                      }}
                    >
                      {item.year}
                    </span>
                    <span className="text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                      {item.era}
                    </span>
                    {item.isAnchorStory && (
                      <span
                        className="text-xs font-bold px-2.5 py-1 rounded-full"
                        style={{
                          backgroundColor: 'var(--bg-warm-soft)',
                          color: 'var(--brand-warm)',
                        }}
                      >
                        ★ Anchor Story
                      </span>
                    )}
                  </div>
                  <div className="text-lg font-bold">{item.title}</div>
                  {(item.place || item.people) && (
                    <div className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
                      {item.place && <span>Place: {item.place}</span>}
                      {item.place && item.people && <span> &middot; </span>}
                      {item.people && <span>People: {item.people}</span>}
                    </div>
                  )}
                  {item.notes && <p className="text-sm pt-1">{item.notes}</p>}
                </div>

                <div className="flex sm:flex-col gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateEvent(item.id, { isAnchorStory: !item.isAnchorStory })
                    }
                    className={item.isAnchorStory ? 'btn-warm text-sm px-3 min-h-[42px]' : 'btn-secondary text-sm px-3 min-h-[42px]'}
                  >
                    <Star className="w-4 h-4" />
                    <span>{item.isAnchorStory ? 'Anchor Story' : 'Star Story'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEvent(item.id)}
                    className="btn-secondary text-sm px-3 min-h-[42px]"
                    aria-label={`Remove ${item.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Step 1.4: AI Memory Sparks                                                 */
/* -------------------------------------------------------------------------- */

interface MemorySparksStudioProps {
  project: MemoirProject;
  aiSettings: AISettings;
  onSaveSparks: (sparks: string[]) => void;
  onAddSparkToTimeline: (sparkQuestion: string) => void;
  onOpenAISetup: () => void;
}

export const MemorySparksStudio: React.FC<MemorySparksStudioProps> = ({
  project,
  aiSettings,
  onSaveSparks,
  onAddSparkToTimeline,
  onOpenAISetup,
}) => {
  const [addedIndex, setAddedIndex] = useState<Record<number, boolean>>({});
  const promptText = buildMemorySparksPrompt(project.profile);

  const parseQuestions = (raw: string): string[] => {
    const lines = raw
      .split('\n')
      .map((l) => l.replace(/^\s*[\d\-*•.)]+\s*/, '').trim())
      .filter((l) => l.length > 12);
    return lines.length > 0 ? lines : [raw.trim()];
  };

  const handleLoadCurated = () => {
    onSaveSparks(buildOfflineSparks(project.profile));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={handleLoadCurated} className="btn-secondary">
          <Lightbulb className="w-5 h-5" />
          <span>Load 8 Instant Curated Memory Questions</span>
        </button>
      </div>

      <PromptBridgeCard
        title="Generate Personalized Era-Specific Memory Questions"
        description={`Tailored to ${
          project.profile.birthYear ? `born around ${project.profile.birthYear}` : 'your generation'
        }${project.profile.hometown ? ` in ${project.profile.hometown}` : ''}.`}
        aiSettings={aiSettings}
        systemPrompt="You are a warm memoir coach helping a senior citizen spark vivid life memories."
        userPrompt={promptText}
        copyablePrompt={promptText}
        actionLabel="Ask AI for 8 Personalized Memory Sparks"
        applyLabel="Save These Questions Below"
        onResult={(reply) => onSaveSparks(parseQuestions(reply))}
        onOpenAISetup={onOpenAISetup}
      />

      {project.aiSparks.length > 0 && (
        <div className="card-surface p-6 space-y-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5" style={{ color: 'var(--brand-warm)' }} />
            <span>Your Memory Sparks ({project.aiSparks.length})</span>
          </h3>
          <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
            When a question reminds you of a real story, tap “Add to Timeline” to save it for
            Session 2!
          </p>
          <div className="space-y-3">
            {project.aiSparks.map((spark, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}
              >
                <p className="font-medium m-0">{spark}</p>
                <button
                  type="button"
                  disabled={addedIndex[idx]}
                  onClick={() => {
                    onAddSparkToTimeline(spark);
                    setAddedIndex((prev) => ({ ...prev, [idx]: true }));
                  }}
                  className={addedIndex[idx] ? 'btn-secondary shrink-0 text-sm' : 'btn-primary shrink-0 text-sm'}
                >
                  {addedIndex[idx] ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Added to Timeline!</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Add to Timeline</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
