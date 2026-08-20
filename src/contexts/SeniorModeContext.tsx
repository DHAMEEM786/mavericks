import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';

interface SeniorModeContextType {
  isSeniorMode: boolean;
  toggleSeniorMode: () => void;
}

const SeniorModeContext = createContext<SeniorModeContextType | undefined>(undefined);

export const SeniorModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, updateSeniorMode } = useAuth();
  const [isSeniorMode, setIsSeniorMode] = useState<boolean>(user?.seniorMode || false);

  useEffect(() => {
    if (user?.seniorMode !== undefined) {
      setIsSeniorMode(user.seniorMode);
    }
  }, [user?.seniorMode]);

  useEffect(() => {
    if (isSeniorMode) {
      document.body.classList.add('senior-mode');
    } else {
      document.body.classList.remove('senior-mode');
    }
  }, [isSeniorMode]);

  const toggleSeniorMode = () => {
    const next = !isSeniorMode;
    setIsSeniorMode(next);
    updateSeniorMode(next);
  };

  return (
    <SeniorModeContext.Provider value={{ isSeniorMode, toggleSeniorMode }}>
      {children}
    </SeniorModeContext.Provider>
  );
};

export const useSeniorMode = () => {
  const ctx = useContext(SeniorModeContext);
  if (!ctx) throw new Error("useSeniorMode must be used within SeniorModeProvider");
  return ctx;
};
