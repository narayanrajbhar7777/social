import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Database, FileJson, CheckCircle2, Server, Key, User as UserIcon, Globe } from 'lucide-react';
import { PasswordInput } from './PasswordInput';

export const StorageModeModal: React.FC = () => {
  const { showStorageModal, setShowStorageModal, updateStorageMode } = useAuth();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  const [step, setStep] = useState<'prompt' | 'form'>('prompt');
  const [dbType, setDbType] = useState<'PostgreSQL' | 'MySQL' | 'MongoDB'>('PostgreSQL');
  const [host, setHost] = useState<string>('localhost');
  const [port, setPort] = useState<number>(5432);
  const [databaseName, setDatabaseName] = useState<string>('scheduler_db');
  const [username, setUsername] = useState<string>('postgres');
  const [password, setPassword] = useState<string>('');
  const [testing, setTesting] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [testSuccess, setTestSuccess] = useState<boolean | null>(null);

  if (!showStorageModal) return null;

  const handleContinueJson = async () => {
    await updateStorageMode('JSON');
    setShowStorageModal(false);
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestSuccess(null);
    try {
      const res = await api.post('/configuration/test-db', {
        dbType,
        host,
        port,
        databaseName,
        username,
        password
      });
      if (res.data.success) {
        setTestSuccess(true);
        toast.success(res.data.message || 'Database connection successful!');
      } else {
        setTestSuccess(false);
        toast.error(res.data.message || 'Connection test failed');
      }
    } catch (err: any) {
      setTestSuccess(false);
      toast.error(err.response?.data?.message || 'Connection failed');
    } finally {
      setTesting(false);
    }
  };

  const handleSaveDatabaseConfig = async () => {
    setSaving(true);
    try {
      await api.post('/configuration/database', {
        dbType,
        host,
        port: Number(port),
        databaseName,
        username,
        password,
        isConnected: true,
        switchToDatabase: true
      });
      toast.success('Database configured & storage mode switched!');
      setShowStorageModal(false);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to save database configuration');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className={`w-11/12 lg:w-3/4 rounded-2xl p-6 border shadow-2xl transition-all ${themeClasses.card}`}>
        {step === 'prompt' ? (
          <div className="text-center space-y-5">
            <div className="mx-auto w-16 h-16 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Database className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-2xl font-bold tracking-tight">Choose Storage Mode</h2>
              <p className="text-sm mt-2 opacity-80">
                Would you like to use a database for persistent storage, or continue with lightweight JSON file storage?
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <button
                onClick={handleContinueJson}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-700 hover:border-indigo-500 bg-slate-800/40 hover:bg-indigo-500/10 transition-all text-left group"
              >
                <FileJson className="w-8 h-8 text-amber-400 mb-2 group-hover:scale-110 transition-transform" />
                <span className="font-semibold text-sm">Continue with JSON Storage</span>
                <span className="text-xs opacity-70 mt-1 text-center">Fast, file-based storage in backend/data</span>
              </button>

              <button
                onClick={() => setStep('form')}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-700 hover:border-indigo-500 bg-slate-800/40 hover:bg-indigo-500/10 transition-all text-left group"
              >
                <Server className="w-8 h-8 text-indigo-400 mb-2 group-hover:scale-110 transition-transform" />
                <span className="font-semibold text-sm">Configure Database</span>
                <span className="text-xs opacity-70 mt-1 text-center">PostgreSQL, MySQL, or MongoDB</span>
              </button>
            </div>

            <div className="text-xs opacity-60">
              Note: You can switch your storage engine anytime in Configuration settings.
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-3 border-slate-700/50">
              <div className="flex items-center space-x-2">
                <Database className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-lg">Configure Database</h3>
              </div>
              <button
                onClick={() => setStep('prompt')}
                className="text-xs opacity-70 hover:opacity-100 underline"
              >
                Back
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold uppercase opacity-75 mb-1">Database Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['PostgreSQL', 'MySQL', 'MongoDB'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setDbType(type);
                        if (type === 'PostgreSQL') setPort(5432);
                        if (type === 'MySQL') setPort(3306);
                        if (type === 'MongoDB') setPort(27017);
                      }}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                        dbType === type
                          ? 'border-indigo-500 bg-indigo-500/20 text-indigo-300'
                          : 'border-slate-700 hover:border-slate-600 bg-slate-800/50 opacity-80'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold uppercase opacity-75 mb-1">Host</label>
                  <div className="relative">
                    <Globe className="w-4 h-4 absolute left-3 top-2.5 opacity-50" />
                    <input
                      type="text"
                      value={host}
                      onChange={(e) => setHost(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase opacity-75 mb-1">Port</label>
                  <input
                    type="number"
                    value={port}
                    onChange={(e) => setPort(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase opacity-75 mb-1">Database Name</label>
                <input
                  type="text"
                  value={databaseName}
                  onChange={(e) => setDatabaseName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase opacity-75 mb-1">Username</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 absolute left-3 top-2.5 opacity-50" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
                <div>
                  <PasswordInput
                    label="Database Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {testSuccess !== null && (
                <div
                  className={`p-3 rounded-lg text-xs flex items-center space-x-2 ${
                    testSuccess ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{testSuccess ? 'Connection Verified Successfully' : 'Connection Test Failed'}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-600 hover:border-slate-400 transition-colors disabled:opacity-50"
              >
                {testing ? 'Testing...' : 'Test Connection'}
              </button>

              <button
                type="button"
                onClick={handleSaveDatabaseConfig}
                disabled={saving}
                className={`px-5 py-2 rounded-xl text-xs font-semibold ${themeClasses.accent} transition-colors disabled:opacity-50 shadow-md`}
              >
                {saving ? 'Saving...' : 'Save Connection'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
