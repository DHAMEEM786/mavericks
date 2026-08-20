import React from 'react';
import { useSeniorMode } from '../contexts/SeniorModeContext';
import { Eye, Check } from 'lucide-react';

export const SeniorModeToggle: React.FC = () => {
  const { isSeniorMode, toggleSeniorMode } = useSeniorMode();

  return (
    <button
      onClick={toggleSeniorMode}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border ${
        isSeniorMode
          ? 'bg-blue-600 text-white border-blue-700 shadow-md shadow-blue-500/20'
          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
      }`}
      title="Toggle Senior Citizen Friendly View"
    >
      <Eye className={`w-4 h-4 ${isSeniorMode ? 'text-white' : 'text-blue-600'}`} />
      <span>Senior Mode</span>
      {isSeniorMode && <Check className="w-3.5 h-3.5 ml-0.5 text-blue-200" />}
    </button>
  );
};
