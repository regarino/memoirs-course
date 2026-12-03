import React, { useState } from 'react';
import { X, Sparkles, CheckCircle2, ShieldCheck } from 'lucide-react';
import { AIProvider, AISettings } from '../types/memoir';
import { callAI } from '../lib/aiService';

interface AISetupModalProps {
  settings: AISettings;
  onSave: (next: AISettings) => void;
  onClose: () => void;
}

export const AISetupModal: React.FC<AISetupModalProps> = ({ settings, onSave, onClose }) => {
  const [provider, setProvider] = useState<AIProvider>(settings.provider);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(
    settings.model || (settings.provider === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash')
  );
  const [testing, setTesting] = useState(false);
  const [testMessage, setTestMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const handleProviderChange = (nextProvider: AIProvider) => {
    setProvider(nextProvider);
    setTestMessage(null);
    if (nextProvider === 'gemini') setModel('gemini-2.5-flash');
    if (nextProvider === 'openai') setModel('gpt-4o-mini');
  };

  const handleTest = async () => {
    setTesting(true);
    setTestMessage(null);
    try {
      const reply = await callAI(
        { provider, apiKey, model },
        'You are a warm memoir assistant.',
        'Reply in one friendly sentence saying you are ready to help write a memoir.'
      );
      setTestMessage({ ok: true, text: `Connected! AI replied: "${reply}"` });
    } catch (err) {
      setTestMessage({
        ok: false,
        text: err instanceof Error ? err.message : 'Could not connect.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    onSave({ provider, apiKey: apiKey.trim(), model: model.trim() });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(20, 26, 22, 0.65)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-setup-title"
    >
      <div className="card-surface max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="ai-setup-title" className="text-2xl font-bold flex items-center gap-2">
              <Sparkles className="w-6 h-6" style={{ color: 'var(--brand-primary)' }} />
              <span>AI Helper Setup</span>
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--ink-secondary)' }}>
              Choose how you would like to use AI during this course. Both options work wonderfully!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary px-3 min-h-[42px]"
            aria-label="Close AI Setup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid gap-3">
          {[
            {
              id: 'prompt-only' as AIProvider,
              title: 'Copy-and-Paste Mode (No API Key Needed)',
              desc: 'Use the course’s built-in Guided Interviewer AND one-click copyable prompts to paste into your own free ChatGPT, Gemini, or Claude account.',
            },
            {
              id: 'gemini' as AIProvider,
              title: 'Built-In Google Gemini (Direct API Key)',
              desc: 'Connect a Google AI Studio Gemini API key so the AI Biographer, Coach, and Photo Storyteller answer directly inside this page.',
            },
            {
              id: 'openai' as AIProvider,
              title: 'Built-In OpenAI / ChatGPT (Direct API Key)',
              desc: 'Connect an OpenAI API key (e.g., gpt-4o-mini) to talk with AI directly inside every lesson.',
            },
          ].map((opt) => (
            <label
              key={opt.id}
              className="flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer"
              style={{
                borderColor: provider === opt.id ? 'var(--brand-primary)' : 'var(--border-color)',
                backgroundColor: provider === opt.id ? 'var(--bg-accent-soft)' : 'var(--bg-surface)',
              }}
            >
              <input
                type="radio"
                name="ai-provider"
                checked={provider === opt.id}
                onChange={() => handleProviderChange(opt.id)}
                className="mt-1.5 w-5 h-5 accent-[#245143]"
              />
              <div>
                <div className="font-bold">{opt.title}</div>
                <div className="text-sm mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                  {opt.desc}
                </div>
              </div>
            </label>
          ))}
        </div>

        {provider !== 'prompt-only' && (
          <div
            className="p-4 rounded-xl border space-y-4"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}
          >
            <div>
              <label className="block font-bold mb-1" htmlFor="api-key-input">
                {provider === 'gemini' ? 'Google Gemini API Key' : 'OpenAI API Key'}
              </label>
              <input
                id="api-key-input"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={provider === 'gemini' ? 'AIza...' : 'sk-...'}
                className="input-field"
              />
              <p className="text-xs mt-1.5 flex items-center gap-1.5" style={{ color: 'var(--ink-secondary)' }}>
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  Your key stays stored only in this browser and connects directly to{' '}
                  {provider === 'gemini' ? 'Google' : 'OpenAI'}.
                </span>
              </p>
            </div>

            <div>
              <label className="block font-bold mb-1" htmlFor="model-input">
                Model Name
              </label>
              <input
                id="model-input"
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="input-field"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleTest}
                disabled={testing || apiKey.trim().length < 8}
                className="btn-secondary"
              >
                {testing ? 'Testing connection…' : 'Test Connection'}
              </button>
            </div>

            {testMessage && (
              <div
                className="p-3 rounded-xl text-sm font-medium border flex items-start gap-2"
                style={{
                  backgroundColor: testMessage.ok ? 'var(--bg-accent-soft)' : 'var(--bg-warm-soft)',
                  borderColor: testMessage.ok ? 'var(--brand-primary)' : 'var(--brand-warm)',
                }}
              >
                {testMessage.ok && <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />}
                <span>{testMessage.text}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="button" onClick={handleSave} className="btn-primary">
            Save AI Settings
          </button>
        </div>
      </div>
    </div>
  );
};
