import React, { useState } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  ExternalLink,
  Settings,
  ClipboardPaste,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { AISettings } from '../types/memoir';
import { callAI, hasLiveAI } from '../lib/aiService';

interface PromptBridgeCardProps {
  title: string;
  description?: string;
  aiSettings: AISettings;
  systemPrompt: string;
  userPrompt: string;
  copyablePrompt: string;
  imageDataUrl?: string;
  actionLabel?: string;
  applyLabel?: string;
  onResult: (responseText: string) => void;
  onOpenAISetup: () => void;
}

export const PromptBridgeCard: React.FC<PromptBridgeCardProps> = ({
  title,
  description,
  aiSettings,
  systemPrompt,
  userPrompt,
  copyablePrompt,
  imageDataUrl,
  actionLabel = 'Ask Built-In AI Now',
  applyLabel = 'Use This Response',
  onResult,
  onOpenAISetup,
}) => {
  const liveReady = hasLiveAI(aiSettings);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState('');
  const [copied, setCopied] = useState(false);
  const [showCopySection, setShowCopySection] = useState(!liveReady);
  const [pastedReply, setPastedReply] = useState('');

  const handleRunBuiltInAI = async () => {
    setLoading(true);
    setError(null);
    try {
      const reply = await callAI(aiSettings, systemPrompt, userPrompt, imageDataUrl);
      setAiResponse(reply);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong asking AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(copyablePrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError('Could not copy automatically. You can select the text in the box and copy it.');
    }
  };

  return (
    <div
      className="rounded-2xl p-5 border-2 space-y-4"
      style={{
        backgroundColor: 'var(--bg-accent-soft)',
        borderColor: 'var(--brand-primary)',
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-lg font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 shrink-0" style={{ color: 'var(--brand-primary)' }} />
            <span>{title}</span>
          </h4>
          {description && (
            <p className="text-sm mt-1" style={{ color: 'var(--ink-secondary)' }}>
              {description}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenAISetup}
          className="text-sm font-bold underline inline-flex items-center gap-1.5 cursor-pointer bg-transparent border-0"
          style={{ color: 'var(--brand-primary)' }}
        >
          <Settings className="w-4 h-4" />
          <span>
            {liveReady
              ? `Using ${aiSettings.provider === 'gemini' ? 'Gemini' : 'OpenAI'}`
              : 'Connect Built-In AI (Optional)'}
          </span>
        </button>
      </div>

      {liveReady && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleRunBuiltInAI}
            disabled={loading}
            className="btn-primary w-full sm:w-auto"
          >
            <Sparkles className="w-5 h-5" />
            <span>{loading ? 'Thinking gently… please wait' : actionLabel}</span>
          </button>

          {error && (
            <div
              className="p-3 rounded-xl border text-sm font-medium"
              style={{
                backgroundColor: 'var(--bg-warm-soft)',
                borderColor: 'var(--brand-warm)',
                color: 'var(--ink-primary)',
              }}
            >
              {error}
            </div>
          )}

          {aiResponse && (
            <div className="card-surface p-4 space-y-3">
              <div className="text-sm font-bold" style={{ color: 'var(--brand-primary)' }}>
                AI Suggestion (review before applying):
              </div>
              <div className="whitespace-pre-wrap text-base leading-relaxed">{aiResponse}</div>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onResult(aiResponse);
                    setAiResponse('');
                  }}
                  className="btn-primary"
                >
                  <Check className="w-5 h-5" />
                  <span>{applyLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAiResponse('')}
                  className="btn-secondary"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Copy-and-Paste Bridge for ChatGPT / Gemini / Claude */}
      <div
        className="rounded-xl p-4 border"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}
      >
        <button
          type="button"
          onClick={() => setShowCopySection((v) => !v)}
          className="w-full flex items-center justify-between text-left font-bold bg-transparent border-0 cursor-pointer p-0"
          style={{ color: 'var(--ink-primary)' }}
        >
          <span>
            {liveReady
              ? 'Or copy this prompt into your own ChatGPT / Gemini / Claude'
              : 'Use with Your Own ChatGPT, Gemini, or Claude (3 Easy Steps)'}
          </span>
          {showCopySection ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>

        {showCopySection && (
          <div className="mt-3 space-y-4">
            <div className="space-y-2">
              <div className="text-sm font-bold" style={{ color: 'var(--brand-primary)' }}>
                Step 1: Copy your personalized prompt
              </div>
              <textarea
                readOnly
                value={copyablePrompt}
                rows={4}
                className="input-field text-sm font-mono"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={handleCopyPrompt} className="btn-primary">
                  {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  <span>{copied ? 'Copied! Ready to Paste' : 'Copy Prompt'}</span>
                </button>

                <a
                  href="https://chatgpt.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary text-sm no-underline"
                >
                  Open ChatGPT <ExternalLink className="w-4 h-4" />
                </a>
                <a
                  href="https://gemini.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary text-sm no-underline"
                >
                  Open Gemini <ExternalLink className="w-4 h-4" />
                </a>
                <a
                  href="https://claude.ai/"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary text-sm no-underline"
                >
                  Open Claude <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
              <label className="block text-sm font-bold" style={{ color: 'var(--brand-primary)' }}>
                Step 2 & 3: Paste AI’s reply below and bring it into your memoir
              </label>
              <textarea
                value={pastedReply}
                onChange={(e) => setPastedReply(e.target.value)}
                rows={4}
                placeholder="Paste the text AI gave you here…"
                className="input-field"
              />
              <button
                type="button"
                disabled={!pastedReply.trim()}
                onClick={() => {
                  onResult(pastedReply.trim());
                  setPastedReply('');
                }}
                className="btn-warm"
              >
                <ClipboardPaste className="w-5 h-5" />
                <span>{applyLabel}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
