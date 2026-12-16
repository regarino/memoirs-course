import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FolderHeart,
  PenTool,
  Printer,
  Sparkles,
  GraduationCap,
  Megaphone,
} from 'lucide-react';
import { COURSE_SESSIONS, LESSON_STEPS } from '../data/curriculum';
import { ActiveView, KeepsakeItem, MemoirProject } from '../types/memoir';

interface HomeViewProps {
  project: MemoirProject;
  keepsakes: KeepsakeItem[];
  onNavigate: (view: ActiveView) => void;
  onLoadSample: () => Promise<void>;
}

export const HomeView: React.FC<HomeViewProps> = ({
  project,
  keepsakes,
  onNavigate,
  onLoadSample,
}) => {
  const completedSet = new Set(project.completedStepIds);
  const nextIncompleteStep =
    LESSON_STEPS.find((s) => !completedSet.has(s.id)) || LESSON_STEPS[0];
  const progressPct = Math.round((completedSet.size / LESSON_STEPS.length) * 100);
  const isFresh =
    project.chapters.length === 0 &&
    project.timeline.length === 0 &&
    completedSet.size === 0;

  return (
    <div className="space-y-8">
      {/* Warm Welcome Hero */}
      <section
        className="card-surface p-6 sm:p-9 space-y-5 border-2"
        style={{
          backgroundColor: 'var(--bg-accent-soft)',
          borderColor: 'var(--brand-primary)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full"
            style={{ backgroundColor: 'var(--brand-primary)', color: '#ffffff' }}
          >
            Self-Guided 4-Session Memoir Workshop
          </span>
          <span className="text-sm font-bold" style={{ color: 'var(--brand-primary)' }}>
            {completedSet.size} of {LESSON_STEPS.length} Steps Complete ({progressPct}%)
          </span>
        </div>

        <div className="space-y-2 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight m-0">
            {project.profile.authorName.trim()
              ? `Welcome back, ${project.profile.authorName.trim()}!`
              : 'Turn Your Favorite Memories into a Book Your Family Will Treasure'}
          </h1>
          <p className="text-lg m-0" style={{ color: 'var(--ink-secondary)' }}>
            Move at your own calm pace through four interactive sessions. Speak or type your
            memories, let AI act as your friendly biographer, upload treasured photos, and print or
            share your finished memoir — all saved privately on this device.
          </p>
        </div>

        {/* Progress Bar */}
        <div
          className="w-full h-3.5 rounded-full overflow-hidden border"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full transition-all duration-300"
            style={{ width: `${progressPct}%`, backgroundColor: 'var(--brand-primary)' }}
          />
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => onNavigate({ type: 'lesson', stepId: nextIncompleteStep.id })}
            className="btn-primary text-lg px-6"
          >
            <span>
              {completedSet.size === 0
                ? 'Begin Session 1, Step 1'
                : `Continue: ${nextIncompleteStep.shortTitle}`}
            </span>
            <ArrowRight className="w-5 h-5" />
          </button>

          {isFresh && (
            <button
              type="button"
              onClick={() => void onLoadSample()}
              className="btn-secondary"
            >
              <Sparkles className="w-5 h-5" />
              <span>Explore a Sample Finished Memoir</span>
            </button>
          )}
        </div>
      </section>

      {/* Quick Jump Workspace Studios */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate({ type: 'chapters' })}
          className="card-surface p-5 text-left cursor-pointer hover:border-[#245143] transition-colors space-y-2"
        >
          <div className="flex items-center justify-between">
            <PenTool className="w-7 h-7" style={{ color: 'var(--brand-primary)' }} />
            <span
              className="text-sm font-bold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              {project.chapters.length} {project.chapters.length === 1 ? 'chapter' : 'chapters'}
            </span>
          </div>
          <div className="text-xl font-bold">My Chapters</div>
          <p className="text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
            Write, dictate with your voice, or polish your stories anytime.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ type: 'keepsakes' })}
          className="card-surface p-5 text-left cursor-pointer hover:border-[#245143] transition-colors space-y-2"
        >
          <div className="flex items-center justify-between">
            <FolderHeart className="w-7 h-7" style={{ color: 'var(--brand-warm)' }} />
            <span
              className="text-sm font-bold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              {keepsakes.length} {keepsakes.length === 1 ? 'file' : 'files'}
            </span>
          </div>
          <div className="text-xl font-bold">Keepsake Vault</div>
          <p className="text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
            Upload photos, scanned letters, and voice recordings to place in your book.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ type: 'book' })}
          className="card-surface p-5 text-left cursor-pointer hover:border-[#245143] transition-colors space-y-2"
        >
          <div className="flex items-center justify-between">
            <Printer className="w-7 h-7" style={{ color: 'var(--brand-primary)' }} />
            <span
              className="text-sm font-bold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              PDF / Word
            </span>
          </div>
          <div className="text-xl font-bold">Book Preview & Print</div>
          <p className="text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
            See your formatted memoir book and print or save a copy for family.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ type: 'marketing' })}
          className="card-surface p-5 text-left cursor-pointer hover:border-[#245143] transition-colors space-y-2"
        >
          <div className="flex items-center justify-between">
            <Megaphone className="w-7 h-7" style={{ color: 'var(--brand-warm)' }} />
            <span
              className="text-sm font-bold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              3 printables
            </span>
          </div>
          <div className="text-xl font-bold">Marketing Materials</div>
          <p className="text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
            Open, print, or download the app cover, landing page, and ad.
          </p>
        </button>
      </section>

      {/* 4-Session Roadmap */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold m-0">Your 4-Session Course Roadmap</h2>
          <button
            type="button"
            onClick={() => onNavigate({ type: 'instructor' })}
            className="text-sm font-bold underline inline-flex items-center gap-1.5 bg-transparent border-0 cursor-pointer"
            style={{ color: 'var(--brand-primary)' }}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Teaching this class? Open Instructor Guide</span>
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {COURSE_SESSIONS.map((session) => {
            const steps = LESSON_STEPS.filter((s) => s.sessionNumber === session.number);
            const doneCount = steps.filter((s) => completedSet.has(s.id)).length;
            const allDone = doneCount === steps.length;
            return (
              <div key={session.number} className="card-surface p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
                      style={{
                        backgroundColor: allDone
                          ? 'var(--bg-accent-soft)'
                          : 'var(--bg-subtle)',
                        color: allDone ? 'var(--brand-primary)' : 'var(--ink-secondary)',
                      }}
                    >
                      {session.estimatedTime} &middot; {doneCount}/{steps.length} done
                    </span>
                    {allDone && (
                      <CheckCircle2 className="w-6 h-6" style={{ color: 'var(--brand-primary)' }} />
                    )}
                  </div>

                  <h3 className="text-xl font-bold m-0">{session.title}</h3>
                  <p className="text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
                    {session.subtitle}
                  </p>

                  <ul className="list-none p-0 pt-2 space-y-1.5">
                    {steps.map((st) => {
                      const done = completedSet.has(st.id);
                      return (
                        <li key={st.id}>
                          <button
                            type="button"
                            onClick={() => onNavigate({ type: 'lesson', stepId: st.id })}
                            className="w-full text-left text-sm py-1.5 px-2.5 rounded-lg flex items-center gap-2 cursor-pointer border-0 transition-colors"
                            style={{
                              backgroundColor: done ? 'var(--bg-accent-soft)' : 'transparent',
                              color: 'var(--ink-primary)',
                            }}
                          >
                            {done ? (
                              <CheckCircle2
                                className="w-4 h-4 shrink-0"
                                style={{ color: 'var(--brand-primary)' }}
                              />
                            ) : (
                              <BookOpen
                                className="w-4 h-4 shrink-0 opacity-60"
                              />
                            )}
                            <span className="font-semibold">
                              {st.sessionNumber}.{st.stepInSession} {st.shortTitle}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate({ type: 'lesson', stepId: steps[0].id })}
                  className="btn-secondary w-full"
                >
                  <span>Open Session {session.number}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
