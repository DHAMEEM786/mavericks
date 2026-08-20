import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-[#F8FAFC]">
      <div className="text-center space-y-4 max-w-md">
        <h1 className="text-6xl font-black text-blue-600">404</h1>
        <h2 className="text-2xl font-extrabold text-slate-900">Page Not Found</h2>
        <p className="text-xs text-slate-600">
          The requested page could not be located.
        </p>
        <Link
          to="/"
          className="inline-block px-6 py-3 rounded-2xl bg-blue-600 text-white font-extrabold text-xs shadow-md"
        >
          Return to SilverHands Home
        </Link>
      </div>
    </div>
  );
};
