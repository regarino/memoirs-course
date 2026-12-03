import React, { useEffect, useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { SpeechRate } from '../types/memoir';
import { isSpeechSynthesisSupported, speakText, stopSpeaking } from '../lib/speech';

interface ReadAloudButtonProps {
  text: string;
  speechRate: SpeechRate;
  label?: string;
  compact?: boolean;
}

export const ReadAloudButton: React.FC<ReadAloudButtonProps> = ({
  text,
  speechRate,
  label = 'Listen Aloud',
  compact = false,
}) => {
  const [speaking, setSpeaking] = useState(false);
  const supported = isSpeechSynthesisSupported();

  useEffect(() => {
    return () => {
      if (speaking) stopSpeaking();
    };
  }, [speaking]);

  if (!supported) return null;

  const handleClick = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      speakText(text, speechRate, () => setSpeaking(false));
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`${speaking ? 'btn-warm' : 'btn-secondary'} ${
        compact ? 'text-sm px-3 py-2 min-h-[42px]' : ''
      }`}
      aria-pressed={speaking}
    >
      {speaking ? <Square className="w-4 h-4 shrink-0" /> : <Volume2 className="w-5 h-5 shrink-0" />}
      <span>{speaking ? 'Stop Reading' : label}</span>
    </button>
  );
};
