import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  LayoutDashboard,
  Settings,
  Users,
  FileCode2,
  Mail,
  MessageSquare,
  Send,
  History,
  User,
  LogOut,
  ChevronDown,
  ChevronRight,
  Database,
  Smartphone,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { logout, storageMode } = useAuth();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  const location = useLocation();

  const [openSubmenus, setOpenSubmenus] = useState<{ [key: string]: boolean }>({
    config: location.pathname.startsWith('/configuration'),
    templates: location.pathname.startsWith('/templates'),
    logs: location.pathname.startsWith('/logs'),
  });

  const toggleSubmenu = (menu: string) => {
    setOpenSubmenus(prev => ({ ...prev, [menu]: !prev[menu] }));
  };

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
      isActive
        ? `${themeClasses.accent} shadow-md`
        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
    }`;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 w-64 ${themeClasses.card} border-r border-slate-700/60 flex flex-col transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 flex items-center justify-between border-b border-slate-700/50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Mail className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-sm tracking-tight text-white">GlobalTech</h1>
              <span className="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase">
                Scheduler App
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="flex-1 overflow-y-auto p-4 space-y-1 text-xs">
          <NavLink to="/dashboard" className={navItemClass} onClick={onClose}>
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </NavLink>

          {/* Configuration Dropdown */}
          <div>
            <button
              onClick={() => toggleSubmenu('config')}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800/60 hover:text-white transition-all"
            >
              <div className="flex items-center space-x-3">
                <Settings className="w-4 h-4 text-indigo-400" />
                <span>Configuration</span>
              </div>
              {openSubmenus.config ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
            {openSubmenus.config && (
              <div className="ml-6 pl-2 border-l border-slate-700/60 space-y-1 mt-1">
                <NavLink to="/configuration/email" className={navItemClass} onClick={onClose}>
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email (SMTP)</span>
                </NavLink>
                <NavLink to="/configuration/sms" className={navItemClass} onClick={onClose}>
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>SMS API</span>
                </NavLink>
                <NavLink to="/configuration/whatsapp" className={navItemClass} onClick={onClose}>
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp Web</span>
                </NavLink>
                <NavLink to="/configuration/database" className={navItemClass} onClick={onClose}>
                  <Database className="w-3.5 h-3.5" />
                  <span>Database</span>
                </NavLink>
              </div>
            )}
          </div>

          <NavLink to="/contacts" className={navItemClass} onClick={onClose}>
            <Users className="w-4 h-4 text-emerald-400" />
            <span>Contacts</span>
          </NavLink>

          {/* Templates Dropdown */}
          <div>
            <button
              onClick={() => toggleSubmenu('templates')}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800/60 hover:text-white transition-all"
            >
              <div className="flex items-center space-x-3">
                <FileCode2 className="w-4 h-4 text-amber-400" />
                <span>Templates</span>
              </div>
              {openSubmenus.templates ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
            {openSubmenus.templates && (
              <div className="ml-6 pl-2 border-l border-slate-700/60 space-y-1 mt-1">
                <NavLink to="/templates/email" className={navItemClass} onClick={onClose}>
                  <span>Email Templates</span>
                </NavLink>
                <NavLink to="/templates/sms" className={navItemClass} onClick={onClose}>
                  <span>SMS Templates</span>
                </NavLink>
                <NavLink to="/templates/whatsapp" className={navItemClass} onClick={onClose}>
                  <span>WhatsApp Templates</span>
                </NavLink>
              </div>
            )}
          </div>

          <NavLink to="/email-scheduler" className={navItemClass} onClick={onClose}>
            <Mail className="w-4 h-4 text-indigo-400" />
            <span>Email Scheduler</span>
          </NavLink>

          <NavLink to="/sms-scheduler" className={navItemClass} onClick={onClose}>
            <Smartphone className="w-4 h-4 text-purple-400" />
            <span>SMS Scheduler</span>
          </NavLink>

          <NavLink to="/whatsapp-accounts" className={navItemClass} onClick={onClose}>
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <span>WhatsApp Accounts</span>
          </NavLink>

          <NavLink to="/whatsapp-scheduler" className={navItemClass} onClick={onClose}>
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            <span>WhatsApp Scheduler</span>
          </NavLink>

          {/* Logs Dropdown */}
          <div>
            <button
              onClick={() => toggleSubmenu('logs')}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800/60 hover:text-white transition-all"
            >
              <div className="flex items-center space-x-3">
                <History className="w-4 h-4 text-cyan-400" />
                <span>Execution Logs</span>
              </div>
              {openSubmenus.logs ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
            {openSubmenus.logs && (
              <div className="ml-6 pl-2 border-l border-slate-700/60 space-y-1 mt-1">
                <NavLink to="/logs/email" className={navItemClass} onClick={onClose}>
                  <span>Email Logs</span>
                </NavLink>
                <NavLink to="/logs/sms" className={navItemClass} onClick={onClose}>
                  <span>SMS Logs</span>
                </NavLink>
                <NavLink to="/logs/whatsapp" className={navItemClass} onClick={onClose}>
                  <span>WhatsApp Logs</span>
                </NavLink>
              </div>
            )}
          </div>

          <NavLink to="/profile" className={navItemClass} onClick={onClose}>
            <User className="w-4 h-4 text-pink-400" />
            <span>Admin Profile</span>
          </NavLink>
        </div>

        {/* Footer info & Logout */}
        <div className="p-4 border-t border-slate-700/50 space-y-3">
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center space-x-2">
              <Database className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-[11px] font-semibold">Mode:</span>
            </div>
            <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
              storageMode === 'DATABASE' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            }`}>
              {storageMode}
            </span>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold border border-rose-500/20 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};
