import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface AudioSpeakButtonProps {
  text: string;
  label?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const AudioSpeakButton: React.FC<AudioSpeakButtonProps> = ({ 
  text, 
  label, 
  className,
  size = 'md'
}) => {
  const { language } = useLanguage();
  const [speaking, setSpeaking] = useState(false);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!('speechSynthesis' in window)) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();

    // Prepare speech utterance
    const utterance = new SpeechSynthesisUtterance(text);

    // Set voice language according to active preferred language
    if (language === 'ta') {
      utterance.lang = 'ta-IN';
    } else if (language === 'hi') {
      utterance.lang = 'hi-IN';
    } else {
      utterance.lang = 'en-IN';
    }

    // Senior-friendly speech speed (slightly slower for clarity)
    utterance.rate = 0.88;
    utterance.pitch = 1.0;

    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const buttonSizeClasses = {
    sm: "px-2.5 py-1 text-[11px]",
    md: "px-3 py-1.5 text-xs",
    lg: "px-4 py-2 text-sm"
  };

  return (
    <button
      type="button"
      onClick={handleSpeak}
      className={className || `rounded-full bg-blue-50 hover:bg-blue-100 text-blue-700 font-extrabold border border-blue-200 flex items-center gap-1.5 transition-all shadow-2xs ${buttonSizeClasses[size]}`}
      title="Listen details in preferred language"
    >
      {speaking ? (
        <>
          <VolumeX className="w-4 h-4 text-red-500 animate-pulse" />
          <span className="text-red-600 font-bold">{label || (language === 'ta' ? 'நிறுத்து' : language === 'hi' ? 'रोकें' : 'Stop')}</span>
        </>
      ) : (
        <>
          <Volume2 className="w-4 h-4 text-blue-600" />
          <span>{label || (language === 'ta' ? '🔊 விவரங்களை கேள்' : language === 'hi' ? '🔊 विवरण सुनें' : '🔊 Listen Details')}</span>
        </>
      )}
    </button>
  );
};
