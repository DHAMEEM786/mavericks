import React from 'react';
import { Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-slate-200 py-8 px-4 text-center text-slate-500 text-xs mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white font-extrabold text-xs">
            S
          </div>
          <span className="font-bold text-slate-800 text-sm">SilverHands</span>
          <span>— Technology that respects experience.</span>
        </div>

        <p className="flex items-center gap-1">
          Made with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> for Senior Citizens & Homemakers in India
        </p>

        <p className="text-slate-400">
          © {new Date().getFullYear()} SilverHands Platform. Connected to Firebase.
        </p>
      </div>
    </footer>
  );
};
