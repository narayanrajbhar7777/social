import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme, ThemeMode } from '../context/ThemeContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import { User as UserIcon, Mail, Palette, Save, Camera, ShieldCheck } from 'lucide-react';
import { PasswordInput } from '../components/PasswordInput';

export const Profile: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { theme, setTheme, getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState(user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250');
  const [saving, setSaving] = useState(false);

  const themePresets: { mode: ThemeMode; title: string; desc: string }[] = [
    { mode: 'dark', title: 'Dark Slate', desc: 'Modern dark theme with subtle indigo glassmorphism' },
    { mode: 'light', title: 'Light Crisp', desc: 'Clean, professional light mode styling' },
    { mode: 'ocean', title: 'Ocean Sapphire', desc: 'Vibrant deep cyan and aquatic gradient' },
    { mode: 'emerald', title: 'Emerald Mint', desc: 'Sleek dark green and mint accents' },
    { mode: 'sunset', title: 'Sunset Purple', desc: 'Rich neon purple and pink gradient' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: any = { name, email, avatar, theme };
      if (password) payload.password = password;

      await api.put('/me', payload);
      toast.success('Admin profile updated successfully');
      setPassword('');
      await refreshUser();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* Top Header */}
      <div className="border-b border-slate-700/50 pb-4">
        <h1 className="text-2xl font-extrabold tracking-tight">Admin Profile & Settings</h1>
        <p className="text-xs opacity-75 mt-1">Manage administrator credentials, profile avatar, and theme settings</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        {/* Profile Card */}
        <div className={`p-6 rounded-2xl border ${themeClasses.card} space-y-6 w-full text-xs`}>
          <div className="flex items-center space-x-4 border-b border-slate-700/50 pb-4">
            <div className="relative group">
              <img
                src={avatar}
                alt={name}
                className="w-20 h-20 rounded-2xl object-cover ring-4 ring-indigo-500/40 shadow-xl"
              />
              <button
                type="button"
                onClick={() => {
                  const url = prompt('Enter image URL for avatar:', avatar);
                  if (url) setAvatar(url);
                }}
                className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
              >
                <Camera className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h2 className="text-lg font-bold text-white">{user?.name}</h2>
              <p className="opacity-75">{user?.email}</p>
              <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                System Administrator
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block font-semibold uppercase opacity-75 mb-1">Full Name</label>
              <div className="relative">
                <UserIcon className="w-4 h-4 absolute left-3 top-3 opacity-50" />
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold uppercase opacity-75 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 opacity-50" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="col-span-2">
              <PasswordInput
                label="New Password (Leave blank to keep unchanged)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          </div>
        </div>

        {/* Theme Preference Selection */}
        <div className={`p-6 rounded-2xl border ${themeClasses.card} space-y-4 text-xs`}>
          <div className="flex items-center space-x-2 border-b border-slate-700/50 pb-3">
            <Palette className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold text-base">Developed Application Theme</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {themePresets.map(preset => (
              <button
                key={preset.mode}
                type="button"
                onClick={() => setTheme(preset.mode)}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  theme === preset.mode
                    ? 'border-indigo-500 bg-indigo-500/15 shadow-lg'
                    : 'border-slate-700/70 hover:border-slate-600 bg-slate-900/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">{preset.title}</span>
                  {theme === preset.mode && <ShieldCheck className="w-4 h-4 text-indigo-400" />}
                </div>
                <p className="text-[11px] opacity-70 mt-1">{preset.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className={`px-6 py-2.5 rounded-xl font-bold ${themeClasses.accent} shadow-xl flex items-center space-x-2 disabled:opacity-50`}
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Profile...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
