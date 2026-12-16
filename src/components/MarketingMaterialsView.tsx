import React from 'react';
import { Download, ExternalLink, Megaphone, Printer } from 'lucide-react';

const materials = [
  {
    title: 'Living Pages Cover',
    description:
      'A colorful, welcoming one-page introduction to the memoir workshop, suitable for printing or sharing.',
    file: 'campaign-cover.html',
    label: 'Cover page',
  },
  {
    title: 'Living Pages Landing Page',
    description:
      'A concise overview of the course, its accessibility features, privacy, and how to get started.',
    file: 'landing-page.html',
    label: 'Course overview',
  },
  {
    title: 'Living Pages Ad',
    description:
      'A square promotional design for community groups, libraries, flyers, or social media.',
    file: 'app-ad.html',
    label: 'Square ad',
  },
];

export const MarketingMaterialsView: React.FC = () => (
  <div className="space-y-6">
    <header className="card-surface p-6 sm:p-8 space-y-3">
      <div className="flex items-center gap-3">
        <Megaphone className="w-8 h-8" style={{ color: 'var(--brand-warm)' }} />
        <h1 className="text-3xl font-bold m-0">Marketing Materials & Printables</h1>
      </div>
      <p className="text-lg m-0" style={{ color: 'var(--ink-secondary)' }}>
        Open a design to print it or save it as a PDF. You can also download each standalone HTML
        document to keep or share.
      </p>
    </header>

    <div className="grid md:grid-cols-2 gap-5">
      {materials.map((material, index) => (
        <section key={material.file} className="card-surface p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold m-0">{material.title}</h2>
            <span
              className="shrink-0 rounded-full px-3 py-1 text-sm font-bold"
              style={{
                backgroundColor: index === 1 ? 'var(--bg-accent-soft)' : 'var(--bg-warm-soft)',
                color: index === 1 ? 'var(--brand-primary)' : 'var(--brand-warm)',
              }}
            >
              {material.label}
            </span>
          </div>
          <p className="m-0 flex-1" style={{ color: 'var(--ink-secondary)' }}>
            {material.description}
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={`./${material.file}`}
              target="_blank"
              rel="noreferrer"
              className="btn-primary no-underline"
            >
              <Printer className="w-5 h-5" />
              <span>Open / Print / Save PDF</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <a
              href={`./${material.file}`}
              download
              className="btn-secondary no-underline"
            >
              <Download className="w-5 h-5" />
              <span>Download HTML</span>
            </a>
          </div>
        </section>
      ))}
    </div>

    <aside
      className="rounded-xl border p-5"
      style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}
    >
      <h2 className="text-lg font-bold m-0">Save a printable PDF</h2>
      <p className="mt-2 mb-0" style={{ color: 'var(--ink-secondary)' }}>
        Choose <strong>Open / Print / Save PDF</strong>, then select <strong>Print / Save as PDF</strong>{' '}
        on the page. In the print dialog, choose your printer or select <strong>Save as PDF</strong>{' '}
        as the destination.
      </p>
    </aside>
  </div>
);
