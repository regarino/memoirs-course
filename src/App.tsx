import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookHeart,
  CheckCircle2,
  Circle,
  Contrast,
  Download,
  FolderHeart,
  GraduationCap,
  HelpCircle,
  Home,
  Menu,
  Megaphone,
  PenTool,
  Printer,
  Settings,
  Sparkles,
  Volume2,
  X,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import {
  AccessibilitySettings,
  ActiveView,
  AISettings,
  AuthorProfile,
  BackupBundle,
  BookDesign,
  InterviewSession,
  KeepsakeItem,
  MemoirChapter,
  MemoirProject,
  TextScale,
  TimelineEvent,
} from './types/memoir';
import {
  createEmptyProject,
  deleteKeepsake,
  generateId,
  loadAccessibilitySettings,
  loadAISettings,
  loadKeepsakes,
  loadProject,
  replaceAllKeepsakes,
  saveAccessibilitySettings,
  saveAISettings,
  saveKeepsake,
  saveProject,
} from './lib/storage';
import { hasLiveAI } from './lib/aiService';
import { stopSpeaking } from './lib/speech';
import {
  COURSE_SESSIONS,
  getNextStepId,
  getPrevStepId,
  getStepById,
  LESSON_STEPS,
} from './data/curriculum';
import { createSampleMemoirData } from './data/sampleMemoir';
import { ReadAloudButton } from './components/ReadAloudButton';
import { AISetupModal } from './components/AISetupModal';
import { BackupModal } from './components/BackupModal';
import { HomeView } from './components/HomeView';
import { InstructorGuideView } from './components/InstructorGuideView';
import { MarketingMaterialsView } from './components/MarketingMaterialsView';
import {
  MemorySparksStudio,
  ProfileFocusStudio,
  TimelineBuilderStudio,
  WelcomeBasicsStudio,
} from './components/studios/Session1Studios';
import {
  AIInterviewerStudio,
  ChapterStudio,
  VoiceCalibrationStudio,
} from './components/studios/Session2Studios';
import {
  KeepsakeVaultStudio,
  PhotoStorytellingStudio,
  PolishReadAloudStudio,
} from './components/studios/Session3Studios';
import {
  BookPreviewPrintStudio,
  ChapterOrderStudio,
  CoverAndFrontmatterStudio,
  ExportCelebrateStudio,
} from './components/studios/Session4Studios';

export function App() {
  const [project, setProject] = useState<MemoirProject>(createEmptyProject);
  const [keepsakes, setKeepsakes] = useState<KeepsakeItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saveLabel, setSaveLabel] = useState('Saved on this device');

  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(
    loadAccessibilitySettings
  );
  const [aiSettings, setAiSettings] = useState<AISettings>(loadAISettings);

  const [activeView, setActiveView] = useState<ActiveView>({ type: 'home' });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAISetup, setShowAISetup] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [showStepTip, setShowStepTip] = useState(false);

  const saveTimerRef = useRef<number | null>(null);

  // Load initial data from IndexedDB
  useEffect(() => {
    let active = true;
    Promise.all([loadProject(), loadKeepsakes()]).then(([proj, ks]) => {
      if (!active) return;
      setProject(proj);
      setKeepsakes(ks);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Apply theme & text scale to documentElement
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', accessibility.theme);
    document.documentElement.setAttribute('data-text-scale', accessibility.textScale);
    saveAccessibilitySettings(accessibility);
  }, [accessibility]);

  // Debounced auto-save to IndexedDB
  useEffect(() => {
    if (!loaded) return;
    setSaveLabel('Saving…');
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      saveProject(project)
        .then(() => {
          const timeStr = new Date().toLocaleTimeString([], {
            hour: 'numeric',
            minute: '2-digit',
          });
          setSaveLabel(`Saved on this device · ${timeStr}`);
        })
        .catch(() => setSaveLabel('Save pending'));
    }, 350);
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [project, loaded]);

  const navigate = useCallback((nextView: ActiveView) => {
    stopSpeaking();
    setActiveView(nextView);
    setMobileMenuOpen(false);
    setShowStepTip(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Project mutators
  const updateProfile = useCallback((patch: Partial<AuthorProfile>) => {
    setProject((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const updateBookDesign = useCallback((patch: Partial<BookDesign>) => {
    setProject((prev) => ({
      ...prev,
      bookDesign: { ...prev.bookDesign, ...patch },
    }));
  }, []);

  const addTimelineEvent = useCallback((ev: TimelineEvent) => {
    setProject((prev) => ({ ...prev, timeline: [...prev.timeline, ev] }));
  }, []);

  const updateTimelineEvent = useCallback(
    (id: string, patch: Partial<TimelineEvent>) => {
      setProject((prev) => ({
        ...prev,
        timeline: prev.timeline.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      }));
    },
    []
  );

  const deleteTimelineEvent = useCallback((id: string) => {
    setProject((prev) => ({
      ...prev,
      timeline: prev.timeline.filter((e) => e.id !== id),
    }));
  }, []);

  const saveInterview = useCallback((session: InterviewSession) => {
    setProject((prev) => {
      const exists = prev.interviews.some((i) => i.id === session.id);
      return {
        ...prev,
        interviews: exists
          ? prev.interviews.map((i) => (i.id === session.id ? session : i))
          : [session, ...prev.interviews],
      };
    });
  }, []);

  const addChapter = useCallback((chapter: MemoirChapter) => {
    setProject((prev) => ({ ...prev, chapters: [...prev.chapters, chapter] }));
  }, []);

  const createChapterFromDraft = useCallback(
    (title: string, era: string, content: string, linkedTimelineId?: string) => {
      setProject((prev) => {
        const newCh: MemoirChapter = {
          id: generateId('ch'),
          title: title || `Chapter ${prev.chapters.length + 1}`,
          era,
          summary: '',
          content,
          linkedTimelineId,
          order: prev.chapters.length,
          updatedAt: Date.now(),
          revisionChecklist: {
            checkedNamesAndDates: false,
            soundsLikeMyVoice: false,
            readAloudOnce: false,
            addedSensoryDetails: false,
          },
        };
        return { ...prev, chapters: [...prev.chapters, newCh] };
      });
    },
    []
  );

  const updateChapter = useCallback((id: string, patch: Partial<MemoirChapter>) => {
    setProject((prev) => ({
      ...prev,
      chapters: prev.chapters.map((c) =>
        c.id === id ? { ...c, ...patch, updatedAt: Date.now() } : c
      ),
    }));
  }, []);

  const appendToChapter = useCallback((chapterId: string, extraParagraph: string) => {
    setProject((prev) => ({
      ...prev,
      chapters: prev.chapters.map((c) =>
        c.id === chapterId
          ? {
              ...c,
              content: c.content ? `${c.content}\n\n${extraParagraph}` : extraParagraph,
              updatedAt: Date.now(),
            }
          : c
      ),
    }));
  }, []);

  const deleteChapter = useCallback((id: string) => {
    setProject((prev) => ({
      ...prev,
      chapters: prev.chapters
        .filter((c) => c.id !== id)
        .map((c, idx) => ({ ...c, order: idx })),
    }));
  }, []);

  const reorderChapters = useCallback((orderedIds: string[]) => {
    setProject((prev) => {
      const map = new Map(prev.chapters.map((c) => [c.id, c]));
      const reordered = orderedIds
        .map((id, idx) => {
          const item = map.get(id);
          return item ? { ...item, order: idx } : null;
        })
        .filter(Boolean) as MemoirChapter[];
      return { ...prev, chapters: reordered };
    });
  }, []);

  const markStepComplete = useCallback((stepId: string) => {
    setProject((prev) =>
      prev.completedStepIds.includes(stepId)
        ? prev
        : { ...prev, completedStepIds: [...prev.completedStepIds, stepId] }
    );
  }, []);

  // Keepsake mutators (synced with IndexedDB media store)
  const handleAddKeepsake = useCallback(async (item: KeepsakeItem) => {
    await saveKeepsake(item);
    setKeepsakes((prev) => [item, ...prev]);
  }, []);

  const handleUpdateKeepsake = useCallback(
    async (id: string, patch: Partial<KeepsakeItem>) => {
      setKeepsakes((prev) => {
        const next = prev.map((k) => (k.id === id ? { ...k, ...patch } : k));
        const updated = next.find((k) => k.id === id);
        if (updated) void saveKeepsake(updated);
        return next;
      });
    },
    []
  );

  const handleDeleteKeepsake = useCallback(async (id: string) => {
    await deleteKeepsake(id);
    setKeepsakes((prev) => prev.filter((k) => k.id !== id));
    setProject((prev) =>
      prev.bookDesign.coverPhotoId === id
        ? { ...prev, bookDesign: { ...prev.bookDesign, coverPhotoId: null } }
        : prev
    );
  }, []);

  // Backup / Sample / Reset handlers
  const handleRestoreBackup = useCallback(async (bundle: BackupBundle) => {
    const cleanProject: MemoirProject = {
      ...createEmptyProject(),
      ...bundle.project,
      id: 'current-memoir',
    };
    await saveProject(cleanProject);
    await replaceAllKeepsakes(bundle.keepsakes);
    setProject(cleanProject);
    setKeepsakes(bundle.keepsakes);
  }, []);

  const handleLoadSample = useCallback(async () => {
    const sample = createSampleMemoirData();
    await saveProject(sample.project);
    await replaceAllKeepsakes(sample.keepsakes);
    setProject(sample.project);
    setKeepsakes(sample.keepsakes);
  }, []);

  const handleResetEmpty = useCallback(async () => {
    const blank = createEmptyProject();
    await saveProject(blank);
    await replaceAllKeepsakes([]);
    setProject(blank);
    setKeepsakes([]);
  }, []);

  const completedSet = new Set(project.completedStepIds);
  const progressPct = Math.round((completedSet.size / LESSON_STEPS.length) * 100);
  const liveAI = hasLiveAI(aiSettings);

  const renderLessonStudio = (stepId: string) => {
    const step = getStepById(stepId);
    switch (step.activityType) {
      case 'welcome-ai-basics':
        return (
          <WelcomeBasicsStudio
            aiSettings={aiSettings}
            onOpenAISetup={() => setShowAISetup(true)}
            onLoadSample={handleLoadSample}
          />
        );
      case 'profile-and-focus':
        return (
          <ProfileFocusStudio
            profile={project.profile}
            onChangeProfile={updateProfile}
          />
        );
      case 'timeline-builder':
        return (
          <TimelineBuilderStudio
            timeline={project.timeline}
            onAddEvent={addTimelineEvent}
            onUpdateEvent={updateTimelineEvent}
            onDeleteEvent={deleteTimelineEvent}
          />
        );
      case 'memory-sparks':
        return (
          <MemorySparksStudio
            project={project}
            aiSettings={aiSettings}
            onSaveSparks={(sparks) => setProject((p) => ({ ...p, aiSparks: sparks }))}
            onAddSparkToTimeline={(sparkQuestion) =>
              addTimelineEvent({
                id: generateId('tl'),
                year: 'Memory Spark',
                era: 'Childhood & Roots',
                title: sparkQuestion.slice(0, 78),
                notes: sparkQuestion,
                people: '',
                place: '',
                isAnchorStory: true,
              })
            }
            onOpenAISetup={() => setShowAISetup(true)}
          />
        );
      case 'voice-calibration':
        return (
          <VoiceCalibrationStudio
            profile={project.profile}
            aiSettings={aiSettings}
            onChangeProfile={updateProfile}
            onOpenAISetup={() => setShowAISetup(true)}
          />
        );
      case 'ai-interviewer':
        return (
          <AIInterviewerStudio
            project={project}
            aiSettings={aiSettings}
            speechRate={accessibility.speechRate}
            onSaveInterview={saveInterview}
            onCreateChapterFromDraft={createChapterFromDraft}
            onOpenAISetup={() => setShowAISetup(true)}
          />
        );
      case 'chapter-studio':
        return (
          <ChapterStudio
            project={project}
            aiSettings={aiSettings}
            speechRate={accessibility.speechRate}
            onAddChapter={addChapter}
            onUpdateChapter={updateChapter}
            onDeleteChapter={deleteChapter}
            onOpenAISetup={() => setShowAISetup(true)}
          />
        );
      case 'sensory-coaching':
        return (
          <ChapterStudio
            project={project}
            aiSettings={aiSettings}
            speechRate={accessibility.speechRate}
            highlightCoach
            onAddChapter={addChapter}
            onUpdateChapter={updateChapter}
            onDeleteChapter={deleteChapter}
            onOpenAISetup={() => setShowAISetup(true)}
          />
        );
      case 'keepsake-upload':
        return (
          <KeepsakeVaultStudio
            keepsakes={keepsakes}
            chapters={project.chapters}
            onAddKeepsake={handleAddKeepsake}
            onUpdateKeepsake={handleUpdateKeepsake}
            onDeleteKeepsake={handleDeleteKeepsake}
          />
        );
      case 'photo-storytelling':
        return (
          <PhotoStorytellingStudio
            project={project}
            keepsakes={keepsakes}
            aiSettings={aiSettings}
            onUpdateKeepsake={handleUpdateKeepsake}
            onAppendToChapter={appendToChapter}
            onOpenAISetup={() => setShowAISetup(true)}
          />
        );
      case 'attach-keepsakes':
        return (
          <KeepsakeVaultStudio
            keepsakes={keepsakes}
            chapters={project.chapters}
            focusPlacement
            onAddKeepsake={handleAddKeepsake}
            onUpdateKeepsake={handleUpdateKeepsake}
            onDeleteKeepsake={handleDeleteKeepsake}
          />
        );
      case 'polish-read-aloud':
        return (
          <PolishReadAloudStudio
            chapters={project.chapters}
            speechRate={accessibility.speechRate}
            onUpdateChapter={updateChapter}
          />
        );
      case 'cover-and-frontmatter':
        return (
          <CoverAndFrontmatterStudio
            profile={project.profile}
            bookDesign={project.bookDesign}
            keepsakes={keepsakes}
            onChangeProfile={updateProfile}
            onChangeDesign={updateBookDesign}
          />
        );
      case 'chapter-order':
        return (
          <ChapterOrderStudio
            chapters={project.chapters}
            onReorderChapters={reorderChapters}
          />
        );
      case 'book-preview-print':
        return <BookPreviewPrintStudio project={project} keepsakes={keepsakes} />;
      case 'export-and-celebrate':
        return (
          <ExportCelebrateStudio
            project={project}
            keepsakes={keepsakes}
            onGoToBookPreview={() => navigate({ type: 'book' })}
          />
        );
    }
  };

  const renderSidebarContent = () => (
    <div className="space-y-6 pb-8">
      {/* Home Link */}
      <button
        type="button"
        onClick={() => navigate({ type: 'home' })}
        className="w-full text-left px-4 py-3 rounded-xl font-bold flex items-center gap-3 cursor-pointer border-2 transition-colors"
        style={{
          backgroundColor:
            activeView.type === 'home' ? 'var(--brand-primary)' : 'var(--bg-surface)',
          color: activeView.type === 'home' ? '#ffffff' : 'var(--ink-primary)',
          borderColor:
            activeView.type === 'home' ? 'var(--brand-primary)' : 'var(--border-color)',
        }}
      >
        <Home className="w-5 h-5 shrink-0" />
        <span>Course Home & Progress</span>
      </button>

      {/* Overall Progress Pill */}
      <div
        className="p-3.5 rounded-xl border space-y-2"
        style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}
      >
        <div className="flex justify-between text-xs font-bold">
          <span>Your Journey</span>
          <span>
            {completedSet.size}/{LESSON_STEPS.length} ({progressPct}%)
          </span>
        </div>
        <div
          className="w-full h-2.5 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--bg-surface)' }}
        >
          <div
            className="h-full transition-all"
            style={{ width: `${progressPct}%`, backgroundColor: 'var(--brand-primary)' }}
          />
        </div>
      </div>

      {/* Quick Workshop Studios */}
      <div className="space-y-1.5">
        <div
          className="text-xs font-bold uppercase tracking-wider px-2"
          style={{ color: 'var(--ink-secondary)' }}
        >
          My Memoir Workspace
        </div>
        {[
          {
            view: { type: 'chapters' } as ActiveView,
            label: 'My Chapters',
            count: project.chapters.length,
            icon: PenTool,
          },
          {
            view: { type: 'keepsakes' } as ActiveView,
            label: 'Keepsake Vault',
            count: keepsakes.length,
            icon: FolderHeart,
          },
          {
            view: { type: 'book' } as ActiveView,
            label: 'Book Preview & Print',
            count: null,
            icon: Printer,
          },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeView.type === item.view.type;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => navigate(item.view)}
              className="w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-between cursor-pointer border transition-colors"
              style={{
                backgroundColor: isActive ? 'var(--bg-accent-soft)' : 'transparent',
                borderColor: isActive ? 'var(--brand-primary)' : 'transparent',
                color: 'var(--ink-primary)',
              }}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-primary)' }} />
                <span>{item.label}</span>
              </span>
              {item.count !== null && (
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-bold"
                  style={{ backgroundColor: 'var(--bg-subtle)' }}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 4 Sessions Accordion List */}
      <div className="space-y-4">
        <div
          className="text-xs font-bold uppercase tracking-wider px-2"
          style={{ color: 'var(--ink-secondary)' }}
        >
          Guided Course Sessions
        </div>

        {COURSE_SESSIONS.map((session) => {
          const steps = LESSON_STEPS.filter((s) => s.sessionNumber === session.number);
          return (
            <div key={session.number} className="space-y-1">
              <div
                className="text-xs font-bold px-2 pt-1"
                style={{ color: 'var(--brand-primary)' }}
              >
                {session.title}
              </div>
              {steps.map((st) => {
                const isCurrent =
                  activeView.type === 'lesson' && activeView.stepId === st.id;
                const done = completedSet.has(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => navigate({ type: 'lesson', stepId: st.id })}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 cursor-pointer border transition-colors"
                    style={{
                      backgroundColor: isCurrent
                        ? 'var(--brand-primary)'
                        : done
                        ? 'var(--bg-accent-soft)'
                        : 'transparent',
                      color: isCurrent ? '#ffffff' : 'var(--ink-primary)',
                      borderColor: isCurrent ? 'var(--brand-primary)' : 'transparent',
                    }}
                  >
                    {done ? (
                      <CheckCircle2
                        className="w-4 h-4 shrink-0"
                        style={{ color: isCurrent ? '#ffffff' : 'var(--brand-primary)' }}
                      />
                    ) : (
                      <Circle className="w-4 h-4 shrink-0 opacity-50" />
                    )}
                    <span className="font-semibold leading-snug">
                      {st.sessionNumber}.{st.stepInSession} {st.shortTitle}
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Instructor Guide link */}
      <div className="pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
        <button
          type="button"
          onClick={() => navigate({ type: 'instructor' })}
          className="w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2.5 cursor-pointer border"
          style={{
            backgroundColor:
              activeView.type === 'instructor' ? 'var(--bg-warm-soft)' : 'var(--bg-surface)',
            borderColor:
              activeView.type === 'instructor'
                ? 'var(--brand-warm)'
                : 'var(--border-color)',
            color: 'var(--ink-primary)',
          }}
        >
          <GraduationCap className="w-5 h-5 shrink-0" style={{ color: 'var(--brand-warm)' }} />
          <span>Instructor Companion Guide</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => navigate({ type: 'marketing' })}
        className="w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2.5 cursor-pointer border"
        style={{
          backgroundColor:
            activeView.type === 'marketing' ? 'var(--bg-accent-soft)' : 'var(--bg-surface)',
          borderColor:
            activeView.type === 'marketing' ? 'var(--brand-primary)' : 'var(--border-color)',
          color: 'var(--ink-primary)',
        }}
      >
        <Megaphone className="w-5 h-5 shrink-0" style={{ color: 'var(--brand-primary)' }} />
        <span>Marketing Materials & Printables</span>
      </button>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Persistent Top Accessibility & Comfort Bar */}
      <header
        className="no-print sticky top-0 z-30 border-b-2 px-4 py-2.5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Mobile Menu + Brand + Auto-Save */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden btn-secondary px-2.5 min-h-[42px]"
              aria-label="Toggle Course Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => navigate({ type: 'home' })}
              className="flex items-center gap-2.5 bg-transparent border-0 cursor-pointer p-0 text-left"
              style={{ color: 'var(--ink-primary)' }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--brand-primary)', color: '#ffffff' }}
              >
                <BookHeart className="w-6 h-6" />
              </div>
              <div>
                <div className="font-serif-display font-bold text-lg leading-none">
                  Living Pages
                </div>
                <div className="text-xs font-semibold mt-0.5" style={{ color: 'var(--brand-primary)' }}>
                  ✓ {saveLabel}
                </div>
              </div>
            </button>
          </div>

          {/* Right: Accessibility & Utility Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Text Size Selector */}
            <div
              className="inline-flex items-center rounded-xl border p-0.5"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-strong)' }}
              role="group"
              aria-label="Text Size"
            >
              {(
                [
                  { id: 'standard', label: 'A', title: 'Standard Text Size' },
                  { id: 'large', label: 'A+', title: 'Large Text Size' },
                  { id: 'xlarge', label: 'A++', title: 'Extra Large Text Size' },
                ] as Array<{ id: TextScale; label: string; title: string }>
              ).map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  title={sz.title}
                  onClick={() =>
                    setAccessibility((prev) => ({ ...prev, textScale: sz.id }))
                  }
                  className="px-2.5 py-1.5 rounded-lg text-sm font-bold cursor-pointer border-0"
                  style={{
                    backgroundColor:
                      accessibility.textScale === sz.id
                        ? 'var(--brand-primary)'
                        : 'transparent',
                    color:
                      accessibility.textScale === sz.id
                        ? '#ffffff'
                        : 'var(--ink-primary)',
                  }}
                >
                  {sz.label}
                </button>
              ))}
            </div>

            {/* Contrast Toggle */}
            <button
              type="button"
              onClick={() =>
                setAccessibility((prev) => ({
                  ...prev,
                  theme: prev.theme === 'warm' ? 'high-contrast' : 'warm',
                }))
              }
              className="btn-secondary text-xs px-3 min-h-[40px]"
              title="Switch between Warm Paper and High-Contrast colors"
            >
              <Contrast className="w-4 h-4" />
              <span className="hidden sm:inline">
                {accessibility.theme === 'warm' ? 'High Contrast' : 'Warm Paper'}
              </span>
            </button>

            {/* Speech Pace Toggle */}
            <button
              type="button"
              onClick={() =>
                setAccessibility((prev) => ({
                  ...prev,
                  speechRate: prev.speechRate === 'normal' ? 'relaxed' : 'normal',
                }))
              }
              className="btn-secondary text-xs px-3 min-h-[40px]"
              title="Adjust Read-Aloud speaking speed"
            >
              <Volume2 className="w-4 h-4" />
              <span className="hidden md:inline">
                {accessibility.speechRate === 'relaxed' ? 'Relaxed Audio' : 'Normal Audio'}
              </span>
            </button>

            {/* AI Setup */}
            <button
              type="button"
              onClick={() => setShowAISetup(true)}
              className="btn-secondary text-xs px-3 min-h-[40px]"
            >
              {liveAI ? (
                <Sparkles className="w-4 h-4" style={{ color: 'var(--brand-primary)' }} />
              ) : (
                <Settings className="w-4 h-4" />
              )}
              <span>
                {liveAI
                  ? `AI: ${aiSettings.provider === 'gemini' ? 'Gemini' : 'OpenAI'}`
                  : 'AI Setup'}
              </span>
            </button>

            {/* Backup & Export */}
            <button
              type="button"
              onClick={() => setShowBackupModal(true)}
              className="btn-primary text-xs px-3 min-h-[40px]"
            >
              <Download className="w-4 h-4" />
              <span>Backup / Export</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Shell */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex items-start gap-6 px-4 py-6">
        {/* Desktop Left Rail */}
        <aside className="no-print hidden lg:block w-72 shrink-0 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-1">
          {renderSidebarContent()}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className="no-print fixed inset-0 z-40 lg:hidden flex"
            style={{ backgroundColor: 'rgba(20, 26, 22, 0.55)' }}
          >
            <div
              className="w-80 max-w-[85vw] h-full overflow-y-auto p-4"
              style={{ backgroundColor: 'var(--bg-page)' }}
            >
              <div className="flex justify-between items-center mb-4">
                <span className="font-serif-display font-bold text-lg">Course Menu</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-secondary px-2.5 min-h-[40px]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderSidebarContent()}
            </div>
            <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
          </div>
        )}

        {/* Active View Area */}
        <main className="flex-1 min-w-0 pb-16">
          {!loaded ? (
            <div className="card-surface p-10 text-center font-bold">
              Opening your private memoir workspace…
            </div>
          ) : activeView.type === 'home' ? (
            <HomeView
              project={project}
              keepsakes={keepsakes}
              onNavigate={navigate}
              onLoadSample={handleLoadSample}
            />
          ) : activeView.type === 'chapters' ? (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold m-0">My Memoir Chapters</h1>
                <p className="mt-1" style={{ color: 'var(--ink-secondary)' }}>
                  Write, speak with the microphone, listen back aloud, and polish your stories
                  anytime.
                </p>
              </div>
              <ChapterStudio
                project={project}
                aiSettings={aiSettings}
                speechRate={accessibility.speechRate}
                onAddChapter={addChapter}
                onUpdateChapter={updateChapter}
                onDeleteChapter={deleteChapter}
                onOpenAISetup={() => setShowAISetup(true)}
              />
            </div>
          ) : activeView.type === 'keepsakes' ? (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold m-0">My Keepsake Vault</h1>
                <p className="mt-1" style={{ color: 'var(--ink-secondary)' }}>
                  Upload family photographs, scanned letters, and voice recordings — then link them
                  to any chapter.
                </p>
              </div>
              <KeepsakeVaultStudio
                keepsakes={keepsakes}
                chapters={project.chapters}
                onAddKeepsake={handleAddKeepsake}
                onUpdateKeepsake={handleUpdateKeepsake}
                onDeleteKeepsake={handleDeleteKeepsake}
              />
            </div>
          ) : activeView.type === 'book' ? (
            <div className="space-y-6">
              <div className="no-print">
                <h1 className="text-3xl font-bold m-0">Book Preview & Print</h1>
                <p className="mt-1" style={{ color: 'var(--ink-secondary)' }}>
                  Review your typeset memoir and print or save a PDF copy anytime.
                </p>
              </div>
              <BookPreviewPrintStudio project={project} keepsakes={keepsakes} />
            </div>
          ) : activeView.type === 'instructor' ? (
            <InstructorGuideView
              onLoadSample={handleLoadSample}
              onResetEmpty={handleResetEmpty}
            />
          ) : activeView.type === 'marketing' ? (
            <MarketingMaterialsView />
          ) : (
            (() => {
              const step = getStepById(activeView.stepId);
              const prevId = getPrevStepId(step.id);
              const nextId = getNextStepId(step.id);
              const isDone = completedSet.has(step.id);
              const listenScript = `${step.title}. ${step.lessonIntro} Key takeaways: ${step.keyTakeaways.join(
                ' '
              )}`;

              return (
                <div className="space-y-6">
                  {/* Lesson Header Card */}
                  <div className="no-print card-surface p-6 sm:p-7 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full"
                          style={{
                            backgroundColor: 'var(--brand-primary)',
                            color: '#ffffff',
                          }}
                        >
                          Session {step.sessionNumber} · Step {step.stepInSession} of 4
                        </span>
                        <span
                          className="text-xs font-bold px-2.5 py-1 rounded-full"
                          style={{
                            backgroundColor: 'var(--bg-subtle)',
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          ~{step.durationMinutes} min
                        </span>
                        {isDone && (
                          <span
                            className="text-xs font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1"
                            style={{
                              backgroundColor: 'var(--bg-accent-soft)',
                              color: 'var(--brand-primary)',
                            }}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Completed
                          </span>
                        )}
                      </div>

                      <ReadAloudButton
                        label="Listen to Instructions"
                        text={listenScript}
                        speechRate={accessibility.speechRate}
                      />
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold leading-snug m-0">
                      {step.title}
                    </h1>

                    <p className="text-lg leading-relaxed m-0">{step.lessonIntro}</p>

                    {/* Bite-Sized Key Takeaways */}
                    <div
                      className="p-4 rounded-xl border space-y-2"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        borderColor: 'var(--border-color)',
                      }}
                    >
                      <div
                        className="text-sm font-bold"
                        style={{ color: 'var(--brand-primary)' }}
                      >
                        Good to Keep in Mind:
                      </div>
                      <ul className="m-0 pl-5 space-y-1 text-sm">
                        {step.keyTakeaways.map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Optional Gentle Reassurance Tip */}
                    <div>
                      <button
                        type="button"
                        onClick={() => setShowStepTip((v) => !v)}
                        className="text-sm font-bold inline-flex items-center gap-1.5 bg-transparent border-0 cursor-pointer underline p-0"
                        style={{ color: 'var(--brand-warm)' }}
                      >
                        <HelpCircle className="w-4 h-4" />
                        <span>
                          {showStepTip
                            ? 'Hide Gentle Tip'
                            : 'Need a quick reassurance tip for this step?'}
                        </span>
                      </button>

                      {showStepTip && (
                        <div
                          className="mt-2 p-3.5 rounded-xl border text-sm font-medium"
                          style={{
                            backgroundColor: 'var(--bg-warm-soft)',
                            borderColor: 'var(--brand-warm)',
                          }}
                        >
                          {step.reassuranceTip}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Embedded Interactive Studio for This Step */}
                  {renderLessonStudio(step.id)}

                  {/* Step Completion & Big Clear Navigation Bar */}
                  <div className="no-print card-surface p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      {prevId ? (
                        <button
                          type="button"
                          onClick={() => navigate({ type: 'lesson', stepId: prevId })}
                          className="btn-secondary"
                        >
                          <ArrowLeft className="w-5 h-5" />
                          <span>Previous Step</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate({ type: 'home' })}
                          className="btn-secondary"
                        >
                          <Home className="w-5 h-5" />
                          <span>Back to Course Home</span>
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {nextId ? (
                        <button
                          type="button"
                          onClick={() => {
                            markStepComplete(step.id);
                            navigate({ type: 'lesson', stepId: nextId });
                          }}
                          className="btn-primary text-base px-6"
                        >
                          <CheckCircle2 className="w-5 h-5" />
                          <span>Mark Complete & Next Step</span>
                          <ArrowRight className="w-5 h-5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            markStepComplete(step.id);
                            navigate({ type: 'home' });
                          }}
                          className="btn-warm text-base px-6"
                        >
                          <CheckCircle2 className="w-5 h-5" />
                          <span>Finish Course & Return Home</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()
          )}
        </main>
      </div>

      {/* Modals */}
      {showAISetup && (
        <AISetupModal
          settings={aiSettings}
          onSave={(next) => {
            setAiSettings(next);
            saveAISettings(next);
          }}
          onClose={() => setShowAISetup(false)}
        />
      )}

      {showBackupModal && (
        <BackupModal
          project={project}
          keepsakes={keepsakes}
          onRestoreBackup={handleRestoreBackup}
          onLoadSample={handleLoadSample}
          onResetEmpty={handleResetEmpty}
          onClose={() => setShowBackupModal(false)}
        />
      )}
    </div>
  );
}

export default App;
