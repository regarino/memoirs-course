import React from 'react';
import {
  ArrowUp,
  ArrowDown,
  Printer,
  Download,
  FileText,
  Globe,
  Award,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import {
  AuthorProfile,
  BookDesign,
  BookTheme,
  KeepsakeItem,
  MemoirChapter,
  MemoirProject,
} from '../../types/memoir';
import {
  downloadBackupJson,
  downloadStandaloneHtmlBook,
  downloadWordDoc,
} from '../../lib/exportUtils';
import { DictationButton } from '../DictationButton';

const BOOK_THEMES: Array<{
  id: BookTheme;
  name: string;
  coverBg: string;
  coverInk: string;
  accent: string;
}> = [
  {
    id: 'classic-cream',
    name: 'Classic Cream',
    coverBg: '#F4EDE0',
    coverInk: '#1D2320',
    accent: '#245143',
  },
  {
    id: 'heritage-navy',
    name: 'Heritage Navy',
    coverBg: '#1D3557',
    coverInk: '#FFFFFF',
    accent: '#1D3557',
  },
  {
    id: 'botanical-sage',
    name: 'Botanical Sage',
    coverBg: '#2D5A4A',
    coverInk: '#FFFFFF',
    accent: '#2D5A4A',
  },
  {
    id: 'warm-terracotta',
    name: 'Warm Terracotta',
    coverBg: '#9E4728',
    coverInk: '#FFFFFF',
    accent: '#9E4728',
  },
];

/* -------------------------------------------------------------------------- */
/* Step 4.1: Book Cover, Dedication & About the Author                        */
/* -------------------------------------------------------------------------- */

interface CoverAndFrontmatterStudioProps {
  profile: AuthorProfile;
  bookDesign: BookDesign;
  keepsakes: KeepsakeItem[];
  onChangeProfile: (patch: Partial<AuthorProfile>) => void;
  onChangeDesign: (patch: Partial<BookDesign>) => void;
}

export const CoverAndFrontmatterStudio: React.FC<CoverAndFrontmatterStudioProps> = ({
  profile,
  bookDesign,
  keepsakes,
  onChangeProfile,
  onChangeDesign,
}) => {
  const photos = keepsakes.filter((k) => k.kind === 'photo');
  const activeTheme =
    BOOK_THEMES.find((t) => t.id === bookDesign.theme) || BOOK_THEMES[0];
  const coverPhoto = photos.find((p) => p.id === bookDesign.coverPhotoId);

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Form Controls */}
      <div className="lg:col-span-7 card-surface p-6 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold mb-1" htmlFor="bk-title">
              Book Title
            </label>
            <input
              id="bk-title"
              type="text"
              value={profile.memoirTitle}
              onChange={(e) => onChangeProfile({ memoirTitle: e.target.value })}
              placeholder="e.g., Porch Lights & Sunday Dinners"
              className="input-field"
            />
          </div>
          <div>
            <label className="block font-bold mb-1" htmlFor="bk-author">
              Author Name
            </label>
            <input
              id="bk-author"
              type="text"
              value={profile.authorName}
              onChange={(e) => onChangeProfile({ authorName: e.target.value })}
              placeholder="Your Name"
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold mb-1" htmlFor="bk-subtitle">
            Subtitle (Optional)
          </label>
          <input
            id="bk-subtitle"
            type="text"
            value={profile.memoirSubtitle}
            onChange={(e) => onChangeProfile({ memoirSubtitle: e.target.value })}
            placeholder="e.g., Memories, Laughter & Lessons from a Full Life"
            className="input-field"
          />
        </div>

        {/* Cover Color Palette */}
        <div>
          <div className="font-bold mb-2">Choose Your Cover Color</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {BOOK_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeDesign({ theme: t.id })}
                className="p-3 rounded-xl border-2 text-center font-bold text-sm cursor-pointer"
                style={{
                  backgroundColor: t.coverBg,
                  color: t.coverInk,
                  borderColor:
                    bookDesign.theme === t.id ? 'var(--brand-warm)' : 'var(--border-strong)',
                  boxShadow:
                    bookDesign.theme === t.id ? '0 0 0 3px var(--brand-warm)' : undefined,
                }}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Cover Photo */}
        <div>
          <label className="block font-bold mb-1" htmlFor="bk-cover-photo">
            Cover Photograph (Optional)
          </label>
          <select
            id="bk-cover-photo"
            value={bookDesign.coverPhotoId || ''}
            onChange={(e) =>
              onChangeDesign({ coverPhotoId: e.target.value || null })
            }
            className="input-field"
          >
            <option value="">No Cover Photo (Classic Typographic Cover)</option>
            {photos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.caption || p.name} {p.year ? `(${p.year})` : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Dedication */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="font-bold" htmlFor="bk-dedication">
              Dedication Page
            </label>
            <DictationButton
              compact
              label="Speak Dedication"
              onTranscript={(spoken) =>
                onChangeProfile({
                  dedication: profile.dedication
                    ? `${profile.dedication} ${spoken}`
                    : spoken,
                })
              }
            />
          </div>
          <textarea
            id="bk-dedication"
            rows={2}
            value={profile.dedication}
            onChange={(e) => onChangeProfile({ dedication: e.target.value })}
            placeholder="e.g., For my children and grandchildren — with all my love."
            className="input-field"
          />
        </div>

        {/* About the Author */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="font-bold" htmlFor="bk-bio">
              About the Author (Back Page)
            </label>
            <DictationButton
              compact
              label="Speak Bio"
              onTranscript={(spoken) =>
                onChangeProfile({
                  aboutAuthor: profile.aboutAuthor
                    ? `${profile.aboutAuthor} ${spoken}`
                    : spoken,
                })
              }
            />
          </div>
          <textarea
            id="bk-bio"
            rows={3}
            value={profile.aboutAuthor}
            onChange={(e) => onChangeProfile({ aboutAuthor: e.target.value })}
            placeholder="A short warm paragraph about where you grew up, what you love doing, and your family."
            className="input-field"
          />
        </div>

        {/* Sections Included */}
        <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--border-color)' }}>
          <div className="font-bold">Book Options</div>
          <div className="grid sm:grid-cols-2 gap-2">
            {[
              { key: 'includeTableOfContents' as const, label: 'Include Table of Contents' },
              { key: 'includeTimeline' as const, label: 'Include Life Timeline Page' },
              { key: 'includeKeepsakeGallery' as const, label: 'Include Keepsake Photo Gallery' },
            ].map((opt) => (
              <label key={opt.key} className="flex items-center gap-2.5 cursor-pointer text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={bookDesign[opt.key]}
                  onChange={(e) => onChangeDesign({ [opt.key]: e.target.checked })}
                  className="w-5 h-5 accent-[#245143]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => onChangeDesign({ fontStyle: 'classic-serif' })}
              className={
                bookDesign.fontStyle === 'classic-serif'
                  ? 'btn-primary text-sm'
                  : 'btn-secondary text-sm'
              }
            >
              Classic Book Serif
            </button>
            <button
              type="button"
              onClick={() => onChangeDesign({ fontStyle: 'clean-sans' })}
              className={
                bookDesign.fontStyle === 'clean-sans'
                  ? 'btn-primary text-sm'
                  : 'btn-secondary text-sm'
              }
            >
              Extra-Clear Sans-Serif
            </button>
          </div>
        </div>
      </div>

      {/* Live Miniature Book Cover Preview */}
      <div className="lg:col-span-5">
        <div className="sticky top-24">
          <div className="text-sm font-bold mb-2 text-center" style={{ color: 'var(--ink-secondary)' }}>
            Live Cover Preview
          </div>
          <div
            className="rounded-2xl p-8 text-center shadow-lg border-2 min-h-[430px] flex flex-col items-center justify-center gap-5"
            style={{
              backgroundColor: activeTheme.coverBg,
              color: activeTheme.coverInk,
              borderColor: 'var(--border-strong)',
              fontFamily:
                bookDesign.fontStyle === 'classic-serif'
                  ? '"Lora", Georgia, serif'
                  : '"Atkinson Hyperlegible", sans-serif',
            }}
          >
            {coverPhoto && (
              <img
                src={coverPhoto.dataUrl}
                alt="Cover preview"
                className="w-48 h-48 object-cover rounded-xl border-4 border-white/75 shadow"
              />
            )}
            <div className="space-y-2">
              <h3 className="text-3xl font-bold leading-tight m-0">
                {profile.memoirTitle.trim() || 'My Memoir'}
              </h3>
              {profile.memoirSubtitle.trim() && (
                <p className="italic opacity-90 text-base m-0">{profile.memoirSubtitle}</p>
              )}
            </div>
            <div className="pt-4 border-t border-current/25 w-40 text-sm uppercase tracking-widest font-bold">
              By {profile.authorName.trim() || 'Your Name'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Step 4.2: Arrange Chapters in Order                                        */
/* -------------------------------------------------------------------------- */

interface ChapterOrderStudioProps {
  chapters: MemoirChapter[];
  onReorderChapters: (orderedIds: string[]) => void;
}

export const ChapterOrderStudio: React.FC<ChapterOrderStudioProps> = ({
  chapters,
  onReorderChapters,
}) => {
  const sorted = [...chapters].sort((a, b) => a.order - b.order);

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= sorted.length) return;
    const copy = [...sorted];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    onReorderChapters(copy.map((c) => c.id));
  };

  if (sorted.length === 0) {
    return (
      <div className="card-surface p-8 text-center">
        <p className="m-0">No chapters yet — create chapters in Session 2 or “My Chapters” first!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sorted.map((ch, idx) => (
        <div
          key={ch.id}
          className="card-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--brand-primary)' }}>
              Chapter {idx + 1} {ch.era ? `· ${ch.era}` : ''}
            </div>
            <div className="text-xl font-bold">{ch.title || 'Untitled Chapter'}</div>
            {ch.summary && (
              <div className="text-sm italic" style={{ color: 'var(--ink-secondary)' }}>
                {ch.summary}
              </div>
            )}
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => move(idx, -1)}
              className="btn-secondary text-sm px-3"
              aria-label={`Move ${ch.title} up`}
            >
              <ArrowUp className="w-4 h-4" />
              <span>Move Up</span>
            </button>
            <button
              type="button"
              disabled={idx === sorted.length - 1}
              onClick={() => move(idx, 1)}
              className="btn-secondary text-sm px-3"
              aria-label={`Move ${ch.title} down`}
            >
              <ArrowDown className="w-4 h-4" />
              <span>Move Down</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Step 4.3 & Standalone Book View: Formatted Book Preview & Print-to-PDF     */
/* -------------------------------------------------------------------------- */

interface BookPreviewPrintStudioProps {
  project: MemoirProject;
  keepsakes: KeepsakeItem[];
}

export const BookPreviewPrintStudio: React.FC<BookPreviewPrintStudioProps> = ({
  project,
  keepsakes,
}) => {
  const { profile, bookDesign } = project;
  const sortedChapters = [...project.chapters].sort((a, b) => a.order - b.order);
  const activeTheme =
    BOOK_THEMES.find((t) => t.id === bookDesign.theme) || BOOK_THEMES[0];
  const coverPhoto = keepsakes.find(
    (k) => k.id === bookDesign.coverPhotoId && k.kind === 'photo'
  );
  const galleryPhotos = keepsakes.filter((k) => k.kind === 'photo' && !k.linkedChapterId);
  const bookFont =
    bookDesign.fontStyle === 'clean-sans'
      ? '"Atkinson Hyperlegible", sans-serif'
      : '"Lora", Georgia, serif';

  return (
    <div className="space-y-6">
      {/* Action Bar (hidden during print) */}
      <div
        className="no-print card-surface p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ backgroundColor: 'var(--bg-accent-soft)', borderColor: 'var(--brand-primary)' }}
      >
        <div>
          <h3 className="text-xl font-bold m-0">Ready to Print or Save as a PDF Book?</h3>
          <p className="text-sm mt-1 mb-0" style={{ color: 'var(--ink-secondary)' }}>
            Click “Print / Save as PDF” below. In the print window, pick your home printer — OR set
            Destination to <strong>Save as PDF</strong> to create a printable book file!
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button type="button" onClick={() => window.print()} className="btn-primary">
            <Printer className="w-5 h-5" />
            <span>Print / Save as PDF</span>
          </button>
          <button
            type="button"
            onClick={() => downloadWordDoc(project, keepsakes)}
            className="btn-secondary"
          >
            <FileText className="w-5 h-5" />
            <span>Word (.doc)</span>
          </button>
        </div>
      </div>

      {/* Printable Book Document */}
      <div
        className="print-only-container bg-white text-[#1d2320] rounded-2xl border-2 p-6 sm:p-12 shadow-md max-w-4xl mx-auto space-y-12"
        style={{
          borderColor: 'var(--border-color)',
          fontFamily: bookFont,
        }}
      >
        {/* Cover Page */}
        <section
          className="rounded-xl p-10 sm:p-16 text-center space-y-6 avoid-break"
          style={{
            backgroundColor: activeTheme.coverBg,
            color: activeTheme.coverInk,
          }}
        >
          {coverPhoto && (
            <img
              src={coverPhoto.dataUrl}
              alt="Memoir cover"
              className="max-w-xs max-h-72 mx-auto rounded-lg border-4 border-white/80 object-cover shadow"
            />
          )}
          <div className="space-y-3">
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight m-0">
              {profile.memoirTitle.trim() || 'My Memoir'}
            </h1>
            {profile.memoirSubtitle.trim() && (
              <p className="text-xl italic opacity-90 m-0">{profile.memoirSubtitle}</p>
            )}
          </div>
          <div className="pt-6 text-lg uppercase tracking-widest font-bold">
            By {profile.authorName.trim() || 'Author'}
          </div>
        </section>

        {/* Dedication */}
        {profile.dedication.trim() && (
          <section className="book-page-break py-12 px-6 text-center italic text-xl text-[#3b4640]">
            <p className="max-w-xl mx-auto whitespace-pre-wrap">{profile.dedication}</p>
          </section>
        )}

        {/* Table of Contents */}
        {bookDesign.includeTableOfContents && sortedChapters.length > 0 && (
          <section className="book-page-break space-y-5">
            <h2
              className="text-3xl font-bold pb-2 border-b-2"
              style={{ color: activeTheme.accent, borderColor: activeTheme.accent }}
            >
              Table of Contents
            </h2>
            <ol className="list-none p-0 space-y-3">
              {sortedChapters.map((ch, idx) => (
                <li
                  key={ch.id}
                  className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-dotted border-[#c9bfb0]"
                >
                  <div>
                    <span className="font-bold mr-3" style={{ color: activeTheme.accent }}>
                      Chapter {idx + 1}
                    </span>
                    <span className="text-lg font-semibold">
                      {ch.title || `Chapter ${idx + 1}`}
                    </span>
                  </div>
                  {ch.era && <span className="text-sm text-[#5b6660]">{ch.era}</span>}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Life Timeline */}
        {bookDesign.includeTimeline && project.timeline.length > 0 && (
          <section className="book-page-break space-y-5">
            <h2
              className="text-3xl font-bold pb-2 border-b-2"
              style={{ color: activeTheme.accent, borderColor: activeTheme.accent }}
            >
              Milestones Along the Way
            </h2>
            <div className="space-y-4">
              {project.timeline.map((ev) => (
                <div
                  key={ev.id}
                  className="pl-4 border-l-4 avoid-break"
                  style={{ borderColor: activeTheme.accent }}
                >
                  <div className="font-bold">
                    {ev.year || ev.era} — {ev.title}
                  </div>
                  {(ev.place || ev.people) && (
                    <div className="text-sm text-[#526059]">
                      {[ev.place, ev.people].filter(Boolean).join(' · ')}
                    </div>
                  )}
                  {ev.notes && <p className="text-sm mt-1 mb-0">{ev.notes}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Chapters */}
        {sortedChapters.length === 0 ? (
          <section className="py-10 text-center text-[#5b6660]">
            <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-60" />
            <p>Your chapters will appear here as soon as you write them in Session 2!</p>
          </section>
        ) : (
          sortedChapters.map((ch, idx) => {
            const chapterPhotos = keepsakes.filter(
              (k) => k.linkedChapterId === ch.id && k.kind === 'photo'
            );
            const chapterAudioOrDocs = keepsakes.filter(
              (k) => k.linkedChapterId === ch.id && k.kind !== 'photo'
            );
            return (
              <article key={ch.id} className="book-page-break space-y-5">
                <div>
                  <div
                    className="text-sm font-bold uppercase tracking-widest"
                    style={{ color: activeTheme.accent }}
                  >
                    Chapter {idx + 1}
                    {ch.era ? ` · ${ch.era}` : ''}
                  </div>
                  <h2 className="text-3xl font-bold mt-1 mb-2">
                    {ch.title || `Chapter ${idx + 1}`}
                  </h2>
                  {ch.summary && (
                    <p
                      className="italic text-[#4e5a54] pl-4 border-l-4 m-0"
                      style={{ borderColor: activeTheme.accent }}
                    >
                      {ch.summary}
                    </p>
                  )}
                </div>

                <div className="space-y-4 text-lg leading-relaxed">
                  {(ch.content || '(No text added yet.)')
                    .split(/\n\s*\n/)
                    .filter((p) => p.trim())
                    .map((para, pIdx) => (
                      <p key={pIdx} className="m-0 whitespace-pre-wrap">
                        {para.trim()}
                      </p>
                    ))}
                </div>

                {chapterPhotos.length > 0 && (
                  <div className="space-y-5 pt-4">
                    {chapterPhotos.map((photo) => (
                      <figure
                        key={photo.id}
                        className="m-0 p-4 rounded-xl border border-[#e3dacb] bg-[#faf7f1] text-center avoid-break"
                      >
                        <img
                          src={photo.dataUrl}
                          alt={photo.caption || photo.name}
                          className="max-h-96 mx-auto rounded"
                        />
                        <figcaption className="mt-3 text-sm text-[#3d4843]">
                          <strong>{photo.caption || photo.name}</strong>
                          {photo.year && ` (${photo.year})`}
                          {photo.people && ` — ${photo.people}`}
                          {photo.storyNote && (
                            <div className="italic mt-1">{photo.storyNote}</div>
                          )}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                )}

                {chapterAudioOrDocs.length > 0 && (
                  <div className="p-4 rounded-xl bg-[#f6f3ec] border border-[#e3dacb] avoid-break">
                    <div className="text-sm font-bold mb-2">Attached Keepsakes:</div>
                    <ul className="m-0 pl-5 space-y-2 text-sm">
                      {chapterAudioOrDocs.map((item) => (
                        <li key={item.id}>
                          <strong>{item.caption || item.name}</strong> ({item.kind})
                          {item.storyNote ? ` — ${item.storyNote}` : ''}
                          {item.kind === 'audio' && (
                            <div className="no-print mt-1">
                              <audio controls src={item.dataUrl} className="h-9" />
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })
        )}

        {/* Keepsake Gallery */}
        {bookDesign.includeKeepsakeGallery && galleryPhotos.length > 0 && (
          <section className="book-page-break space-y-6">
            <h2
              className="text-3xl font-bold pb-2 border-b-2"
              style={{ color: activeTheme.accent, borderColor: activeTheme.accent }}
            >
              Keepsake Photo Gallery
            </h2>
            <div className="grid sm:grid-cols-2 gap-6">
              {galleryPhotos.map((photo) => (
                <figure
                  key={photo.id}
                  className="m-0 p-4 rounded-xl border border-[#e3dacb] bg-[#faf7f1] text-center avoid-break"
                >
                  <img
                    src={photo.dataUrl}
                    alt={photo.caption || photo.name}
                    className="max-h-64 mx-auto rounded object-cover"
                  />
                  <figcaption className="mt-2.5 text-sm text-[#3d4843]">
                    <strong>{photo.caption || photo.name}</strong>
                    {photo.year && ` (${photo.year})`}
                    {photo.people && ` — ${photo.people}`}
                    {photo.storyNote && <div className="italic mt-1">{photo.storyNote}</div>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* About the Author */}
        {profile.aboutAuthor.trim() && (
          <section className="book-page-break space-y-4 avoid-break">
            <h2
              className="text-3xl font-bold pb-2 border-b-2"
              style={{ color: activeTheme.accent, borderColor: activeTheme.accent }}
            >
              About the Author
            </h2>
            <div className="p-6 rounded-xl bg-[#faf7f1] text-lg leading-relaxed whitespace-pre-wrap">
              {profile.aboutAuthor}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Step 4.4: Save Forever, Share & Celebrate                                  */
/* -------------------------------------------------------------------------- */

interface ExportCelebrateStudioProps {
  project: MemoirProject;
  keepsakes: KeepsakeItem[];
  onGoToBookPreview: () => void;
}

export const ExportCelebrateStudio: React.FC<ExportCelebrateStudioProps> = ({
  project,
  keepsakes,
  onGoToBookPreview,
}) => {
  const totalWords = project.chapters.reduce(
    (sum, c) => sum + c.content.trim().split(/\s+/).filter(Boolean).length,
    0
  );

  return (
    <div className="space-y-6">
      {/* Celebration Banner */}
      <div
        className="card-surface p-8 text-center space-y-4 border-2"
        style={{
          backgroundColor: 'var(--bg-accent-soft)',
          borderColor: 'var(--brand-primary)',
        }}
      >
        <Award className="w-14 h-14 mx-auto" style={{ color: 'var(--brand-warm)' }} />
        <h3 className="text-3xl font-bold m-0">
          Bravo, {project.profile.authorName || 'Memoir Author'}!
        </h3>
        <p className="max-w-2xl mx-auto text-lg m-0">
          You have turned your lived memories into a real keepsake for the people you love. Here is
          what you have built so far:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 max-w-2xl mx-auto">
          {[
            { label: 'Chapters', value: project.chapters.length },
            { label: 'Words Written', value: totalWords.toLocaleString() },
            { label: 'Milestones', value: project.timeline.length },
            { label: 'Keepsakes', value: keepsakes.length },
          ].map((stat) => (
            <div key={stat.label} className="card-surface p-4">
              <div className="text-2xl font-bold" style={{ color: 'var(--brand-primary)' }}>
                {stat.value}
              </div>
              <div className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--ink-secondary)' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Download Every Format */}
      <div className="card-surface p-6 space-y-4">
        <h3 className="text-xl font-bold m-0">Save Your Memoir in Lasting Formats</h3>
        <p className="text-sm m-0" style={{ color: 'var(--ink-secondary)' }}>
          We recommend saving at least two formats — for example, a PDF to print AND a Full Backup
          (.json) file on a thumb drive or emailed to a family member.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={onGoToBookPreview}
            className="btn-primary flex-col items-start text-left h-auto py-4"
          >
            <div className="flex items-center gap-2">
              <Printer className="w-5 h-5" />
              <span>Open Book & Print / Save PDF</span>
            </div>
            <span className="text-xs font-normal opacity-90">
              Best for home printing or taking to a print shop for binding.
            </span>
          </button>

          <button
            type="button"
            onClick={() => downloadStandaloneHtmlBook(project, keepsakes)}
            className="btn-warm flex-col items-start text-left h-auto py-4"
          >
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              <span>Download Digital Keepsake Book (.html)</span>
            </div>
            <span className="text-xs font-normal opacity-90">
              Email this single file to kids or grandkids — opens on any phone or computer!
            </span>
          </button>

          <button
            type="button"
            onClick={() => downloadWordDoc(project, keepsakes)}
            className="btn-secondary flex-col items-start text-left h-auto py-4"
          >
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              <span>Download Word Document (.doc)</span>
            </div>
            <span className="text-xs font-normal" style={{ color: 'var(--ink-secondary)' }}>
              Edit further in Microsoft Word, Apple Pages, or Google Docs.
            </span>
          </button>

          <button
            type="button"
            onClick={() => downloadBackupJson(project, keepsakes)}
            className="btn-secondary flex-col items-start text-left h-auto py-4"
          >
            <div className="flex items-center gap-2">
              <Download className="w-5 h-5" />
              <span>Download Full Project Backup (.json)</span>
            </div>
            <span className="text-xs font-normal" style={{ color: 'var(--ink-secondary)' }}>
              Reload your entire workshop (including photos & audio) on any computer later.
            </span>
          </button>
        </div>

        <div
          className="p-4 rounded-xl border flex items-start gap-3 text-sm"
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}
        >
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--brand-primary)' }} />
          <div>
            <strong>What’s next?</strong> Your work stays saved right here whenever you come back.
            Add a new holiday memory, upload newly discovered photos, or record another voice note
            anytime!
          </div>
        </div>
      </div>
    </div>
  );
};
