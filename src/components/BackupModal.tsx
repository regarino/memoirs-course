import React, { useRef, useState } from 'react';
import {
  X,
  Download,
  Upload,
  FileText,
  Globe,
  RotateCcw,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import { BackupBundle, KeepsakeItem, MemoirProject } from '../types/memoir';
import {
  downloadBackupJson,
  downloadStandaloneHtmlBook,
  downloadWordDoc,
  parseBackupFile,
} from '../lib/exportUtils';

interface BackupModalProps {
  project: MemoirProject;
  keepsakes: KeepsakeItem[];
  onRestoreBackup: (bundle: BackupBundle) => Promise<void>;
  onLoadSample: () => Promise<void>;
  onResetEmpty: () => Promise<void>;
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  project,
  keepsakes,
  onRestoreBackup,
  onLoadSample,
  onResetEmpty,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setStatus(null);
    try {
      const bundle = await parseBackupFile(file);
      await onRestoreBackup(bundle);
      setStatus(
        `Backup restored! Loaded ${bundle.project.chapters.length} chapter(s) and ${bundle.keepsakes.length} keepsake(s).`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read that backup file.');
    }
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(20, 26, 22, 0.65)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div className="card-surface max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="backup-modal-title" className="text-2xl font-bold">
              Save, Export & Backup Your Memoir
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--ink-secondary)' }}>
              Your stories and photos are stored privately on this device. Download a copy anytime
              for safekeeping or to share with family.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary px-3 min-h-[42px]"
            aria-label="Close Backup Dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {status && (
          <div
            className="p-4 rounded-xl border-2 flex items-center gap-2 font-medium"
            style={{ backgroundColor: 'var(--bg-accent-soft)', borderColor: 'var(--brand-primary)' }}
          >
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{status}</span>
          </div>
        )}

        {error && (
          <div
            className="p-4 rounded-xl border-2 font-medium"
            style={{ backgroundColor: 'var(--bg-warm-soft)', borderColor: 'var(--brand-warm)' }}
          >
            {error}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              downloadBackupJson(project, keepsakes);
              setStatus('Full backup file (.json) downloaded! Keep it in a safe folder.');
            }}
            className="btn-primary flex-col items-start text-left h-auto py-4"
          >
            <div className="flex items-center gap-2">
              <Download className="w-5 h-5" />
              <span>Full Project Backup (.json)</span>
            </div>
            <span className="text-xs font-normal opacity-90">
              Includes all chapters, timeline, photos, and audio clips so you can reload later.
            </span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary flex-col items-start text-left h-auto py-4"
          >
            <div className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              <span>Restore from Backup (.json)</span>
            </div>
            <span className="text-xs font-normal" style={{ color: 'var(--ink-secondary)' }}>
              Move your memoir onto a new computer or reload an earlier saved copy.
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileSelected}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => {
              downloadWordDoc(project, keepsakes);
              setStatus('Word-compatible document (.doc) downloaded!');
            }}
            className="btn-secondary flex-col items-start text-left h-auto py-4"
          >
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              <span>Export for Word / Docs (.doc)</span>
            </div>
            <span className="text-xs font-normal" style={{ color: 'var(--ink-secondary)' }}>
              Opens in Microsoft Word, Apple Pages, or Google Docs with your photos included.
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              downloadStandaloneHtmlBook(project, keepsakes);
              setStatus('Shareable Digital Keepsake Book (.html) downloaded!');
            }}
            className="btn-secondary flex-col items-start text-left h-auto py-4"
          >
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              <span>Digital Keepsake Book (.html)</span>
            </div>
            <span className="text-xs font-normal" style={{ color: 'var(--ink-secondary)' }}>
              A single beautifully formatted webpage you can email to family — works offline!
            </span>
          </button>
        </div>

        <div
          className="pt-4 border-t space-y-3"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <div className="text-sm font-bold" style={{ color: 'var(--ink-secondary)' }}>
            Classroom & Demo Helpers
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={async () => {
                await onLoadSample();
                setStatus('Loaded Maggie Holloway’s sample memoir so you can explore a finished example!');
              }}
              className="btn-secondary text-sm"
            >
              <BookOpen className="w-4 h-4" />
              <span>Load Sample Memoir (Explore Example)</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="btn-secondary text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Start a Fresh Blank Memoir</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await onResetEmpty();
                    setConfirmReset(false);
                    setStatus('Workspace cleared! You now have a clean blank memoir.');
                  }}
                  className="btn-warm text-sm"
                >
                  Yes, Clear Everything
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="btn-secondary text-sm"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
