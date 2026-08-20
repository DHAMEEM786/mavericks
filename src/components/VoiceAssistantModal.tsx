import React, { useState, useEffect } from 'react';
import { Mic, MicOff, X, Sparkles, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTranscriptReceived?: (transcript: string) => void;
}

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  onTranscriptReceived,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
    }
  }, []);

  const startListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-IN';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const current = event.resultIndex;
        const text = event.results[current][0].transcript;
        setTranscript(text);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (e) {
      setSpeechSupported(false);
    }
  };

  const handleApply = () => {
    if (!transcript) return;
    if (onTranscriptReceived) {
      onTranscriptReceived(transcript);
    } else {
      const lower = transcript.toLowerCase();
      if (lower.includes('earn') || lower.includes('income')) {
        navigate('/provider/earnings');
      } else if (lower.includes('product') || lower.includes('create product')) {
        navigate('/provider/products');
      } else if (lower.includes('customer') || lower.includes('search') || lower.includes('find')) {
        navigate(`/customer/search?q=${encodeURIComponent(transcript)}`);
      } else {
        navigate(`/customer/search?q=${encodeURIComponent(transcript)}`);
      }
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-blue-100 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-2 text-blue-600 font-semibold text-sm">
          <Sparkles className="w-4 h-4" />
          <span>SilverHands AI Voice Assistant</span>
        </div>

        <h3 className="text-xl font-bold text-slate-900 mb-4">
          Speak to SilverHands
        </h3>

        {!speechSupported ? (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm mb-4">
            <p className="font-semibold mb-1">Voice Input Not Available</p>
            <p>Voice input is not available in this browser. Please type your query instead.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6">
            <button
              onClick={isListening ? () => setIsListening(false) : startListening}
              className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/40 ring-8 ring-red-100'
                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-xl shadow-blue-600/30'
              }`}
            >
              {isListening ? (
                <MicOff className="w-10 h-10" />
              ) : (
                <Mic className="w-10 h-10" />
              )}
            </button>
            <p className="mt-4 text-sm font-medium text-slate-600">
              {isListening ? 'Listening... Speak now!' : 'Tap the microphone to speak'}
            </p>
          </div>
        )}

        <div className="mt-2">
          <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wider">
            Voice Transcript / Input Text
          </label>
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder='Try saying: "I have 25 years experience making pickles" or "Find tailoring opportunities near Salem"'
            className="w-full p-3 rounded-xl border border-slate-200 text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none h-24"
          />
        </div>

        <div className="mt-4 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50 text-sm transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            disabled={!transcript.trim()}
            className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all"
          >
            <span>Proceed with AI</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
