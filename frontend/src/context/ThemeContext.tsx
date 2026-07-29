import React, { createContext, useContext, useState, useEffect } from 'react';

export type ThemeMode = 'dark' | 'light' | 'ocean' | 'emerald' | 'sunset';

interface ThemeContextType {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  getThemeClasses: () => { bg: string; card: string; text: string; border: string; accent: string };
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem('theme_mode') as ThemeMode) || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('theme_mode', theme);
    const root = document.documentElement;
    root.classList.remove('dark', 'light', 'theme-ocean', 'theme-emerald', 'theme-sunset');

    if (theme === 'light') {
      root.classList.add('light');
    } else {
      root.classList.add('dark');
      if (theme !== 'dark') {
        root.classList.add(`theme-${theme}`);
      }
    }
  }, [theme]);

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
  };

  const getThemeClasses = () => {
    switch (theme) {
      case 'light':
        return {
          bg: 'bg-slate-50',
          card: 'bg-white border-slate-200 shadow-sm text-slate-800',
          text: 'text-slate-800',
          border: 'border-slate-200',
          accent: 'bg-indigo-600 hover:bg-indigo-700 text-white'
        };
      case 'ocean':
        return {
          bg: 'bg-cyan-950',
          card: 'bg-cyan-900/60 backdrop-blur-md border-cyan-800 text-cyan-100 shadow-lg',
          text: 'text-cyan-100',
          border: 'border-cyan-800',
          accent: 'bg-cyan-600 hover:bg-cyan-500 text-white'
        };
      case 'emerald':
        return {
          bg: 'bg-emerald-950',
          card: 'bg-emerald-900/60 backdrop-blur-md border-emerald-800 text-emerald-100 shadow-lg',
          text: 'text-emerald-100',
          border: 'border-emerald-800',
          accent: 'bg-emerald-600 hover:bg-emerald-500 text-white'
        };
      case 'sunset':
        return {
          bg: 'bg-purple-950',
          card: 'bg-purple-900/60 backdrop-blur-md border-purple-800 text-purple-100 shadow-lg',
          text: 'text-purple-100',
          border: 'border-purple-800',
          accent: 'bg-pink-600 hover:bg-pink-500 text-white'
        };
      case 'dark':
      default:
        return {
          bg: 'bg-slate-900',
          card: 'bg-slate-800/80 backdrop-blur-md border-slate-700/60 text-slate-100 shadow-lg',
          text: 'text-slate-100',
          border: 'border-slate-700/60',
          accent: 'bg-indigo-600 hover:bg-indigo-500 text-white'
        };
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, getThemeClasses }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
};
