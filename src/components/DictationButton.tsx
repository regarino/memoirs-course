import React from 'react';
import { Mic, MicOff } from 'lucide-react';
import { useVoiceDictation } from '../lib/speech';

interface DictationButtonProps {
  onTranscript: (spokenText: string) => void;
  label?: string;
  compact?: boolean;
}

export const DictationButton: React.FC<DictationButtonProps> = ({
  onTranscript,
  label = 'Speak Instead of Typing',
  compact = false,
}) => {
  const { supported, isListening, interimText, error, toggle } = useVoiceDictation(onTranscript);

  return (
    <div className="inline-flex flex-col gap-1.5">
      <button
        type="button"
        onClick={toggle}
        className={`${
          isListening ? 'btn-warm mic-recording' : 'btn-secondary'
        } ${compact ? 'text-sm px-3 py-2 min-h-[42px]' : ''}`}
        aria-pressed={isListening}
        title={
          supported
            ? 'Click to speak your answer using your microphone'
            : 'Voice typing works best in Chrome or Edge'
        }
      >
        {isListening ? <MicOff className="w-5 h-5 shrink-0" /> : <Mic className="w-5 h-5 shrink-0" />}
        <span>{isListening ? 'Listening… Click to Stop' : label}</span>
      </button>

      {isListening && (
        <div
          className="text-sm px-3 py-2 rounded-lg border"
          style={{
            backgroundColor: 'var(--bg-warm-soft)',
            borderColor: 'var(--brand-warm)',
            color: 'var(--ink-primary)',
          }}
        >
          <strong>Listening now:</strong>{' '}
          {interimText ? <em>“{interimText}”</em> : 'Speak clearly at your normal pace…'}
        </div>
      )}

      {error && (
        <p className="text-sm font-medium" style={{ color: 'var(--brand-warm)' }}>
          {error}
        </p>
      )}
    </div>
  );
};
