import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme, ThemeMode } from '../context/ThemeContext';
import {
  Menu,
  Moon,
  Sun,
  Palette,
  Database,
  User as UserIcon,
  ChevronDown,
  Sparkles,
  Plus
} from 'lucide-react';
import { HeaderZoomControl } from './HeaderZoomControl';
import { useNavigate } from 'react-router-dom';

interface NavbarProps {
  onOpenSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSidebar }) => {
  const { user, storageMode, setShowStorageModal } = useAuth();
  const { theme, setTheme, getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  const navigate = useNavigate();

  const [showThemeDropdown, setShowThemeDropdown] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const themeOptions: { mode: ThemeMode; label: string; color: string }[] = [
    { mode: 'dark', label: 'Dark Slate', color: 'bg-slate-800 border-slate-600' },
    { mode: 'light', label: 'Light Modern', color: 'bg-white border-slate-300 text-slate-900' },
    { mode: 'ocean', label: 'Ocean Sapphire', color: 'bg-cyan-900 border-cyan-700' },
    { mode: 'emerald', label: 'Emerald Mint', color: 'bg-emerald-900 border-emerald-700' },
    { mode: 'sunset', label: 'Sunset Purple', color: 'bg-purple-900 border-purple-700' },
  ];

  return (
    <header className={`sticky top-0 z-30 ${themeClasses.card} border-b border-slate-700/60 px-4 py-3 flex items-center justify-between transition-all`}>
      <div className="flex items-center space-x-3">
        <button
          onClick={onOpenSidebar}
          className="p-2 rounded-xl border border-slate-700 hover:bg-slate-800/60 lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Storage Mode Badge */}
        <button
          onClick={() => setShowStorageModal(true)}
          className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-900/60 hover:bg-slate-900 border border-slate-700/80 text-xs font-semibold transition-all group"
          title="Click to switch storage engine mode"
        >
          <Database className="w-3.5 h-3.5 text-indigo-400 group-hover:scale-110 transition-transform" />
          <span className="hidden sm:inline">Storage:</span>
          <span className={`text-[10px] uppercase tracking-wider font-extrabold ${
            storageMode === 'DATABASE' ? 'text-emerald-400' : 'text-amber-400'
          }`}>
            {storageMode} Mode
          </span>
        </button>
      </div>

      <div className="flex items-center space-x-3">
        {/* Quick Scheduler Button */}
        <button
          onClick={() => navigate('/email-scheduler')}
          className={`hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${themeClasses.accent} shadow-md transition-all`}
        >
          <Plus className="w-4 h-4" />
          <span>New Schedule</span>
        </button>

        {/* Theme Engine Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowThemeDropdown(!showThemeDropdown)}
            className="p-2 rounded-xl border border-slate-700 hover:bg-slate-800/60 text-xs flex items-center space-x-1"
            title="Choose Developed App Theme"
          >
            <Palette className="w-4 h-4 text-indigo-400" />
            <span className="hidden md:inline capitalize text-xs font-semibold">{theme}</span>
          </button>

          {showThemeDropdown && (
            <div className="absolute right-0 mt-2 w-48 py-2 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl z-40">
              <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider opacity-60 flex items-center justify-between border-b border-slate-800 pb-2">
                <span>Select Theme</span>
                <Sparkles className="w-3 h-3 text-amber-400" />
              </div>
              {themeOptions.map((opt) => (
                <button
                  key={opt.mode}
                  onClick={() => {
                    setTheme(opt.mode);
                    setShowThemeDropdown(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs hover:bg-slate-800 transition-colors ${
                    theme === opt.mode ? 'text-indigo-400 font-bold' : ''
                  }`}
                >
                  <span>{opt.label}</span>
                  <span className={`w-3.5 h-3.5 rounded-full border ${opt.color}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Header Application Zoom Controller (Default 130%) */}
        <HeaderZoomControl />

        {/* Admin Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center space-x-2 p-1.5 rounded-xl border border-slate-700/80 hover:bg-slate-800/60 transition-all"
          >
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250'}
              alt={user?.name || 'Admin'}
              className="w-7 h-7 rounded-lg object-cover ring-2 ring-indigo-500/40"
            />
            <span className="hidden md:inline text-xs font-semibold text-white max-w-[120px] truncate">
              {user?.name || 'Admin'}
            </span>
            <ChevronDown className="w-3 h-3 opacity-60" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-52 py-2 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl z-40">
              <div className="px-4 py-2 border-b border-slate-800">
                <p className="text-xs font-bold text-white truncate">{user?.name}</p>
                <p className="text-[10px] opacity-60 truncate">{user?.email}</p>
              </div>
              <button
                onClick={() => {
                  navigate('/profile');
                  setShowProfileMenu(false);
                }}
                className="w-full flex items-center space-x-2 px-4 py-2 text-xs hover:bg-slate-800 transition-colors"
              >
                <UserIcon className="w-3.5 h-3.5 text-indigo-400" />
                <span>My Profile</span>
              </button>
              <button
                onClick={() => {
                  navigate('/configuration/email');
                  setShowProfileMenu(false);
                }}
                className="w-full flex items-center space-x-2 px-4 py-2 text-xs hover:bg-slate-800 transition-colors"
              >
                <Database className="w-3.5 h-3.5 text-indigo-400" />
                <span>Configuration</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
