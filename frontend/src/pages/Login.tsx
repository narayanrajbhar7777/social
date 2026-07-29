import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Mail, LogIn, Sparkles, ShieldCheck } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { PasswordInput } from '../components/PasswordInput';
import { ZoomController } from '../components/ZoomController';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  const [email, setEmail] = useState('admin01.globaltech@gmail.com');
  const [password, setPassword] = useState('1234');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const success = await login({ email, password });
    setSubmitting(false);
    if (success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className={`min-h-screen ${themeClasses.bg} flex items-center justify-center p-4 relative overflow-hidden font-sans`}>
      {/* Dynamic Background Effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl pointer-events-none animate-pulse" />

      <div className={`w-full max-w-md rounded-3xl p-8 border ${themeClasses.card} shadow-2xl relative z-10 space-y-6 backdrop-blur-xl`}>
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-4">
            <Mail className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Admin Portal</h1>
          <p className="text-xs opacity-75">Sign in to manage Email & WhatsApp Schedulers</p>
        </div>

        {/* Demo Credentials Box */}
        <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-xs space-y-1.5">
          <div className="flex items-center space-x-1.5 font-bold text-indigo-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Default Credentials</span>
          </div>
          <p className="opacity-90"><strong>Email:</strong> admin01.globaltech@gmail.com</p>
          <p className="opacity-90"><strong>Password:</strong> 1234</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase opacity-75 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-3.5 opacity-50" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-slate-900/60 border border-slate-700/80 focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="admin01.globaltech@gmail.com"
              />
            </div>
          </div>

          <PasswordInput
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={submitting}
            className={`w-full py-3 rounded-xl text-xs font-bold ${themeClasses.accent} shadow-lg flex items-center justify-center space-x-2 transition-all disabled:opacity-50`}
          >
            <LogIn className="w-4 h-4" />
            <span>{submitting ? 'Authenticating...' : 'Sign In as Admin'}</span>
          </button>
        </form>

        <div className="text-center text-[11px] opacity-60 flex items-center justify-center space-x-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>GlobalTech Secure Enterprise Authentication</span>
        </div>
      </div>
      <ZoomController />
    </div>
  );
};
