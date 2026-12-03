import { BackupBundle, KeepsakeItem, MemoirProject } from '../types/memoir';

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatParagraphsHtml(text: string): string {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br/>')}</p>`)
    .join('\n');
}

function slugifyFileName(title: string): string {
  const clean = (title || 'my-memoir')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return clean || 'my-memoir';
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadBackupJson(project: MemoirProject, keepsakes: KeepsakeItem[]): void {
  const bundle: BackupBundle = {
    version: 1,
    exportedAt: new Date().toISOString(),
    project,
    keepsakes,
  };
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
  const dateStr = new Date().toISOString().slice(0, 10);
  const base = slugifyFileName(project.profile.memoirTitle || project.profile.authorName || 'memoir');
  triggerDownload(blob, `${base}-backup-${dateStr}.json`);
}

export async function parseBackupFile(file: File): Promise<BackupBundle> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Partial<BackupBundle>;
  if (!parsed || !parsed.project || !Array.isArray(parsed.keepsakes)) {
    throw new Error('This file does not look like a Living Pages Memoir backup file.');
  }
  return {
    version: parsed.version || 1,
    exportedAt: parsed.exportedAt || new Date().toISOString(),
    project: parsed.project,
    keepsakes: parsed.keepsakes,
  };
}

function buildBookHtmlDocument(
  project: MemoirProject,
  keepsakes: KeepsakeItem[],
  forWord = false
): string {
  const { profile, bookDesign } = project;
  const title = profile.memoirTitle.trim() || 'My Memoir';
  const subtitle = profile.memoirSubtitle.trim();
  const author = profile.authorName.trim() || 'Author';
  const sortedChapters = [...project.chapters].sort((a, b) => a.order - b.order);
  const coverPhoto = keepsakes.find(
    (k) => k.id === bookDesign.coverPhotoId && k.kind === 'photo'
  );

  const themePalette: Record<
    string,
    { bg: string; accent: string; coverBg: string; coverInk: string }
  > = {
    'classic-cream': { bg: '#FCF9F2', accent: '#245143', coverBg: '#F4EDE0', coverInk: '#1D2320' },
    'heritage-navy': { bg: '#FFFFFF', accent: '#1D3557', coverBg: '#1D3557', coverInk: '#FFFFFF' },
    'botanical-sage': { bg: '#FAFBF9', accent: '#2D5A4A', coverBg: '#2D5A4A', coverInk: '#FFFFFF' },
    'warm-terracotta': { bg: '#FFFBF8', accent: '#9E4728', coverBg: '#9E4728', coverInk: '#FFFFFF' },
  };
  const palette = themePalette[bookDesign.theme] || themePalette['classic-cream'];
  const fontFamily =
    bookDesign.fontStyle === 'clean-sans'
      ? '"Segoe UI", Arial, sans-serif'
      : 'Georgia, "Times New Roman", serif';

  const tocHtml =
    bookDesign.includeTableOfContents && sortedChapters.length > 0
      ? `
      <section class="page-break section-block">
        <h2 class="section-heading">Table of Contents</h2>
        <ol class="toc-list">
          ${sortedChapters
            .map(
              (ch, i) => `
            <li>
              <span class="toc-num">Chapter ${i + 1}</span>
              <span class="toc-title">${escapeHtml(ch.title || 'Untitled Chapter')}</span>
              ${ch.era ? `<span class="toc-era">${escapeHtml(ch.era)}</span>` : ''}
            </li>`
            )
            .join('')}
        </ol>
      </section>`
      : '';

  const timelineHtml =
    bookDesign.includeTimeline && project.timeline.length > 0
      ? `
      <section class="page-break section-block">
        <h2 class="section-heading">Milestones Along the Way</h2>
        <div class="timeline-list">
          ${project.timeline
            .map(
              (ev) => `
            <div class="timeline-row">
              <strong>${escapeHtml(ev.year || ev.era)}</strong> — <em>${escapeHtml(ev.title)}</em>
              ${ev.place ? ` (${escapeHtml(ev.place)})` : ''}
              ${ev.notes ? `<div class="timeline-note">${escapeHtml(ev.notes)}</div>` : ''}
            </div>`
            )
            .join('')}
        </div>
      </section>`
      : '';

  const chaptersHtml = sortedChapters
    .map((ch, idx) => {
      const attachedPhotos = keepsakes.filter(
        (k) => k.linkedChapterId === ch.id && k.kind === 'photo'
      );
      const attachedDocs = keepsakes.filter(
        (k) => k.linkedChapterId === ch.id && k.kind !== 'photo'
      );
      return `
      <article class="page-break chapter-block">
        <div class="chapter-kicker">Chapter ${idx + 1}${ch.era ? ` &middot; ${escapeHtml(ch.era)}` : ''}</div>
        <h2 class="chapter-title">${escapeHtml(ch.title || `Chapter ${idx + 1}`)}</h2>
        ${ch.summary ? `<p class="chapter-summary">${escapeHtml(ch.summary)}</p>` : ''}
        <div class="chapter-body">
          ${formatParagraphsHtml(ch.content || '(No text added to this chapter yet.)')}
        </div>
        ${
          attachedPhotos.length > 0
            ? `<div class="photo-grid">
                ${attachedPhotos
                  .map(
                    (p) => `
                  <figure class="photo-figure">
                    <img src="${p.dataUrl}" alt="${escapeHtml(p.caption || p.name)}" />
                    <figcaption>
                      <strong>${escapeHtml(p.caption || p.name)}</strong>
                      ${p.year ? ` (${escapeHtml(p.year)})` : ''}
                      ${p.people ? ` — ${escapeHtml(p.people)}` : ''}
                      ${p.storyNote ? `<div class="story-note">${escapeHtml(p.storyNote)}</div>` : ''}
                    </figcaption>
                  </figure>`
                  )
                  .join('')}
              </div>`
            : ''
        }
        ${
          attachedDocs.length > 0
            ? `<div class="keepsake-notes">
                <h4>Attached Keepsakes</h4>
                <ul>
                  ${attachedDocs
                    .map(
                      (d) =>
                        `<li><strong>${escapeHtml(d.caption || d.name)}</strong> (${d.kind})${
                          d.storyNote ? `: ${escapeHtml(d.storyNote)}` : ''
                        }</li>`
                    )
                    .join('')}
                </ul>
              </div>`
            : ''
        }
      </article>`;
    })
    .join('\n');

  const unlinkedPhotos = keepsakes.filter((k) => k.kind === 'photo' && !k.linkedChapterId);
  const galleryHtml =
    bookDesign.includeKeepsakeGallery && unlinkedPhotos.length > 0
      ? `
      <section class="page-break section-block">
        <h2 class="section-heading">Keepsake Photo Gallery</h2>
        <div class="photo-grid">
          ${unlinkedPhotos
            .map(
              (p) => `
            <figure class="photo-figure">
              <img src="${p.dataUrl}" alt="${escapeHtml(p.caption || p.name)}" />
              <figcaption>
                <strong>${escapeHtml(p.caption || p.name)}</strong>
                ${p.year ? ` (${escapeHtml(p.year)})` : ''}
                ${p.people ? ` — ${escapeHtml(p.people)}` : ''}
                ${p.storyNote ? `<div class="story-note">${escapeHtml(p.storyNote)}</div>` : ''}
              </figcaption>
            </figure>`
            )
            .join('')}
        </div>
      </section>`
      : '';

  const wordNs = forWord
    ? ' xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"'
    : '';

  return `<!DOCTYPE html>
<html lang="en"${wordNs}>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)} — ${escapeHtml(author)}</title>
  <style>
    body {
      font-family: ${fontFamily};
      background: ${forWord ? '#ffffff' : palette.bg};
      color: #1d2320;
      line-height: 1.75;
      margin: 0;
      padding: ${forWord ? '24px' : '40px 20px'};
    }
    .book-wrapper {
      max-width: 760px;
      margin: 0 auto;
      background: #ffffff;
      padding: ${forWord ? '0' : '48px 56px'};
      box-shadow: ${forWord ? 'none' : '0 8px 36px rgba(0,0,0,0.08)'};
      border-radius: ${forWord ? '0' : '12px'};
    }
    .cover-page {
      background: ${palette.coverBg};
      color: ${palette.coverInk};
      padding: 64px 40px;
      text-align: center;
      border-radius: 8px;
      margin-bottom: 40px;
    }
    .cover-page img {
      max-width: 280px;
      max-height: 280px;
      object-fit: cover;
      border-radius: 8px;
      border: 4px solid rgba(255,255,255,0.75);
      margin-bottom: 24px;
    }
    .cover-title {
      font-size: 36px;
      margin: 0 0 12px 0;
      line-height: 1.2;
    }
    .cover-subtitle {
      font-size: 19px;
      font-style: italic;
      opacity: 0.92;
      margin: 0 0 28px 0;
    }
    .cover-author {
      font-size: 18px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-top: 24px;
    }
    .page-break {
      page-break-before: always;
      margin-top: 48px;
      padding-top: 24px;
      border-top: 1px solid #e5ddd0;
    }
    .section-heading {
      color: ${palette.accent};
      font-size: 26px;
      border-bottom: 2px solid ${palette.accent};
      padding-bottom: 8px;
      margin-bottom: 20px;
    }
    .dedication-box {
      font-style: italic;
      text-align: center;
      font-size: 20px;
      padding: 40px 24px;
      color: #3a443f;
    }
    .toc-list {
      list-style: none;
      padding: 0;
    }
    .toc-list li {
      padding: 10px 0;
      border-bottom: 1px dotted #c9bfb0;
      font-size: 17px;
    }
    .toc-num {
      font-weight: bold;
      color: ${palette.accent};
      margin-right: 12px;
    }
    .toc-era {
      color: #5b6660;
      font-size: 14px;
      margin-left: 10px;
    }
    .chapter-kicker {
      text-transform: uppercase;
      letter-spacing: 0.1em;
      font-size: 13px;
      color: ${palette.accent};
      font-weight: bold;
    }
    .chapter-title {
      font-size: 28px;
      margin: 6px 0 16px 0;
      color: #1d2320;
    }
    .chapter-summary {
      font-style: italic;
      color: #4f5c56;
      border-left: 3px solid ${palette.accent};
      padding-left: 14px;
      margin-bottom: 24px;
    }
    .chapter-body p {
      font-size: 17px;
      margin: 0 0 16px 0;
    }
    .photo-grid {
      margin-top: 28px;
    }
    .photo-figure {
      margin: 0 0 24px 0;
      padding: 14px;
      background: #f9f6f0;
      border: 1px solid #e2d9ca;
      border-radius: 8px;
      text-align: center;
      page-break-inside: avoid;
    }
    .photo-figure img {
      max-width: 100%;
      max-height: 400px;
      border-radius: 4px;
    }
    .photo-figure figcaption {
      margin-top: 10px;
      font-size: 14px;
      color: #3d4843;
    }
    .story-note {
      margin-top: 6px;
      font-style: italic;
    }
    .timeline-row {
      margin-bottom: 14px;
      padding-left: 12px;
      border-left: 3px solid ${palette.accent};
    }
    .timeline-note {
      color: #4a5650;
      font-size: 15px;
      margin-top: 4px;
    }
    .about-author {
      background: #f8f5ef;
      padding: 24px;
      border-radius: 8px;
    }
  </style>
</head>
<body>
  <div class="book-wrapper">
    <section class="cover-page">
      ${coverPhoto ? `<img src="${coverPhoto.dataUrl}" alt="Cover photograph" />` : ''}
      <h1 class="cover-title">${escapeHtml(title)}</h1>
      ${subtitle ? `<p class="cover-subtitle">${escapeHtml(subtitle)}</p>` : ''}
      <div class="cover-author">By ${escapeHtml(author)}</div>
    </section>

    ${
      profile.dedication.trim()
        ? `<section class="page-break dedication-box">
            <p>${escapeHtml(profile.dedication).replace(/\n/g, '<br/>')}</p>
          </section>`
        : ''
    }

    ${tocHtml}
    ${timelineHtml}
    ${chaptersHtml}
    ${galleryHtml}

    ${
      profile.aboutAuthor.trim()
        ? `<section class="page-break section-block">
            <h2 class="section-heading">About the Author</h2>
            <div class="about-author">${formatParagraphsHtml(profile.aboutAuthor)}</div>
          </section>`
        : ''
    }
  </div>
</body>
</html>`;
}

export function downloadWordDoc(project: MemoirProject, keepsakes: KeepsakeItem[]): void {
  const html = buildBookHtmlDocument(project, keepsakes, true);
  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const base = slugifyFileName(project.profile.memoirTitle || project.profile.authorName);
  triggerDownload(blob, `${base}-memoir.doc`);
}

export function downloadStandaloneHtmlBook(
  project: MemoirProject,
  keepsakes: KeepsakeItem[]
): void {
  const html = buildBookHtmlDocument(project, keepsakes, false);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const base = slugifyFileName(project.profile.memoirTitle || project.profile.authorName);
  triggerDownload(blob, `${base}-keepsake-book.html`);
}
