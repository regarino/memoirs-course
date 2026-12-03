import React, { useState } from 'react';
import {
  GraduationCap,
  Printer,
  CheckSquare,
  HelpCircle,
  Clock,
  BookOpen,
  RotateCcw,
} from 'lucide-react';

interface InstructorGuideViewProps {
  onLoadSample: () => Promise<void>;
  onResetEmpty: () => Promise<void>;
}

export const InstructorGuideView: React.FC<InstructorGuideViewProps> = ({
  onLoadSample,
  onResetEmpty,
}) => {
  const [notice, setNotice] = useState<string | null>(null);

  const sessionPlans = [
    {
      session: 'Session 1: Sparks & Life Timeline (60–75 min)',
      focus: 'Build confidence, demystify AI’s role, and leave with 4–6 timeline milestones.',
      pacing: [
        '0:00–0:10 — Welcome circle: Ask each student for ONE object or smell from childhood.',
        '0:10–0:20 — Walk through Step 1.1 together (True/False warm-up). Emphasize: "You own the truth; AI just asks great questions."',
        '0:20–0:35 — Students independently complete Step 1.2 (Profile & Focus). Show the Accessibility Bar (Text Size & Read Aloud).',
        '0:35–0:55 — Step 1.3 (Life Timeline Builder) + Step 1.4 (Memory Sparks). Encourage starring 2–3 Anchor Stories.',
        '0:55–1:05 — Optional homework: Ask students to bring 3–5 digital photos (on laptop, USB stick, or emailed to themselves) for Session 3.',
      ],
    },
    {
      session: 'Session 2: AI-Guided Storytelling & First Drafts (75–90 min)',
      focus: 'Overcome blank-page anxiety using Voice Dictation + the AI Biographer Interviewer.',
      pacing: [
        '0:00–0:15 — Step 2.1 (Voice Calibration). Have students pick their tone and run the 2-sentence voice test.',
        '0:15–0:45 — Step 2.2 (AI Biographer Interview). Pair headphones or quiet corners if using voice-to-text. Goal: 4–5 Q&A exchanges -> click "Save/Weave as Chapter Draft."',
        '0:45–1:05 — Step 2.3 (Chapter Studio). Students edit their first draft to remove any phrase that doesn’t sound like them.',
        '1:05–1:20 — Step 2.4 (AI Writing Coach). Invite everyone to try "Where to Add Senses" on one paragraph.',
      ],
    },
    {
      session: 'Session 3: Photos, Keepsakes & Read-Aloud Polish (60–75 min)',
      focus: 'Upload photos/documents, record 1 short voice keepsake, and polish by ear.',
      pacing: [
        '0:00–0:20 — Step 3.1 (Keepsake Vault). Assist anyone transferring photos from phone/email/USB. Remind them to fill in Year & People!',
        '0:20–0:35 — Step 3.2 (Photo Storytelling). Pick 1 photo and run the Caption & Memory Helper.',
        '0:35–0:45 — Step 3.3 (Place Keepsakes into Chapters). Assign photos to matching chapters.',
        '0:45–1:05 — Step 3.4 (Listen & Polish). Have students click "Read This Chapter Aloud" (with headphones or softly) and fix names/dates.',
      ],
    },
    {
      session: 'Session 4: Book Design, Printing & Celebration (60 min)',
      focus: 'Design a real cover, export PDF + Word + Backup, and celebrate every author!',
      pacing: [
        '0:00–0:15 — Step 4.1 & 4.2 (Cover Designer, Dedication, Bio, and Chapter Ordering).',
        '0:15–0:30 — Step 4.3 (Book Preview & Print-to-PDF). Walk through Destination -> "Save as PDF".',
        '0:30–0:45 — Step 4.4 (Save Forever). Make sure every student downloads BOTH their Digital Keepsake (.html) and Full Backup (.json) onto a safe folder or USB drive.',
        '0:45–1:00 — Author Reading Circle! Invite volunteers to read 1 favorite paragraph aloud while the class celebrates.',
      ],
    },
  ];

  const troubleshooting = [
    {
      issue: '“The microphone button isn’t typing what I say.”',
      fix: 'Voice-to-Text works best in Google Chrome or Microsoft Edge. Click the small lock/tune icon to the left of the browser address bar and set Microphone to "Allow," then click the microphone button again.',
    },
    {
      issue: '“AI wrote something too fancy or made up a detail!”',
      fix: 'Celebrate catching it! Remind the student: "You are the boss of your memoir." Show them how to highlight and delete that sentence, or add "Keep sentences short and plainspoken" in Step 2.1.',
    },
    {
      issue: '“My student doesn’t have an API key — what should we use?”',
      fix: 'Leave AI Setup on "Copy-and-Paste Mode"! The Built-In Guided Biographer still conducts full interviews offline, and every AI card gives a 1-click "Copy Prompt" button for their own free ChatGPT, Gemini, or Claude tab. Alternatively, as instructor you can enter a single classroom Gemini API key on lab computers and clear it after class.',
    },
    {
      issue: '“How do students get old printed photos into the computer?”',
      fix: 'Fastest classroom method: take a bright, glare-free photo of the print with their smartphone (or Google PhotoScan app), email it to themselves, and download it onto the computer.',
    },
    {
      issue: '“A student is switching computers between Session 2 and Session 3.”',
      fix: 'Before closing Session 2, click "Backup / Export" in the top bar -> "Full Project Backup (.json)" and save to a USB drive or email it to themselves. On the new computer, click "Backup / Export" -> "Restore from Backup (.json)" — every chapter, photo, and audio clip comes right back!',
    },
  ];

  return (
    <div className="space-y-8 print-only-container">
      <div className="card-surface p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest flex items-center gap-1.5" style={{ color: 'var(--brand-primary)' }}>
            <GraduationCap className="w-4 h-4" />
            <span>Instructor Companion Guide</span>
          </div>
          <h1 className="text-3xl font-bold mt-1 mb-1">
            Teaching Living Pages: 4-Session Facilitation Guide
          </h1>
          <p className="text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
            Designed so seniors can move smoothly at their own pace with minimal troubleshooting.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 no-print shrink-0">
          <a
            href="./presentation.html"
            target="_blank"
            rel="noreferrer"
            className="btn-warm no-underline"
          >
            <BookOpen className="w-5 h-5" />
            <span>Open 10-Min Pitch Presentation</span>
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary"
          >
            <Printer className="w-5 h-5" />
            <span>Print Instructor Guide</span>
          </button>
        </div>
      </div>

      {/* Live Demo Controls */}
      <div className="card-surface p-5 space-y-3 no-print">
        <h2 className="text-xl font-bold m-0">Classroom Projector / Demo Controls</h2>
        <p className="text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
          Load Maggie Holloway’s complete sample memoir when projecting on screen so students see a
          finished book, photos, and interview before starting their own.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={async () => {
              await onLoadSample();
              setNotice('Sample memoir loaded! Click "Book Preview & Print" to show students a finished book.');
            }}
            className="btn-primary text-sm"
          >
            <BookOpen className="w-4 h-4" />
            <span>Load Sample Memoir for Demo</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              await onResetEmpty();
              setNotice('Workspace reset to a clean blank memoir.');
            }}
            className="btn-secondary text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset to Blank Workspace</span>
          </button>
        </div>
        {notice && (
          <div
            className="p-3 rounded-xl text-sm font-bold"
            style={{ backgroundColor: 'var(--bg-accent-soft)', color: 'var(--brand-primary)' }}
          >
            {notice}
          </div>
        )}
      </div>

      {/* Pre-Class Checklist */}
      <div className="card-surface p-6 space-y-3 avoid-break">
        <h2 className="text-2xl font-bold flex items-center gap-2 m-0">
          <CheckSquare className="w-6 h-6" style={{ color: 'var(--brand-primary)' }} />
          <span>Pre-Class Readiness Checklist</span>
        </h2>
        <ul className="space-y-2 pl-5 m-0">
          <li>
            <strong>Recommended Browser:</strong> Google Chrome or Microsoft Edge (gives full support
            for Voice-to-Text dictation and Read Aloud).
          </li>
          <li>
            <strong>Privacy Reassurance:</strong> Remind students on Day 1 that their writing and
            photos live privately in their own browser’s local database — no accounts, passwords, or
            public sharing required.
          </li>
          <li>
            <strong>Audio Comfort:</strong> Bring a few inexpensive earbuds/headphones for Session 2
            (voice typing) and Session 3 (Read-Aloud listening) if teaching in a shared room.
          </li>
          <li>
            <strong>AI Mode Choice:</strong> Decide whether students will use free Copy-and-Paste
            mode with their own ChatGPT/Gemini accounts, or if you will provide a classroom Gemini
            API key in “AI Setup.”
          </li>
        </ul>
      </div>

      {/* 4-Session Minute-by-Minute Pacing */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold flex items-center gap-2 m-0">
          <Clock className="w-6 h-6" style={{ color: 'var(--brand-warm)' }} />
          <span>4-Session Pacing & Lesson Plans</span>
        </h2>

        <div className="grid gap-4">
          {sessionPlans.map((plan) => (
            <div key={plan.session} className="card-surface p-6 space-y-3 avoid-break">
              <h3 className="text-xl font-bold m-0" style={{ color: 'var(--brand-primary)' }}>
                {plan.session}
              </h3>
              <p className="text-sm font-semibold m-0" style={{ color: 'var(--ink-secondary)' }}>
                Core Goal: {plan.focus}
              </p>
              <ul className="space-y-1.5 pl-5 m-0 text-sm">
                {plan.pacing.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Troubleshooting Cheatsheet */}
      <div className="card-surface p-6 space-y-4 avoid-break">
        <h2 className="text-2xl font-bold flex items-center gap-2 m-0">
          <HelpCircle className="w-6 h-6" style={{ color: 'var(--brand-primary)' }} />
          <span>Classroom Troubleshooting Cheatsheet</span>
        </h2>
        <div className="space-y-4">
          {troubleshooting.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}
            >
              <div className="font-bold">{item.issue}</div>
              <p className="text-sm mt-1 mb-0" style={{ color: 'var(--ink-secondary)' }}>
                {item.fix}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
