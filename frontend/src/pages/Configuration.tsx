import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-toastify';
import { Mail, Smartphone, MessageSquare, Database, CheckCircle2, QrCode, RefreshCw, Power, Save, ShieldCheck } from 'lucide-react';
import { PasswordInput } from '../components/PasswordInput';
import { useParams, useNavigate } from 'react-router-dom';

export const Configuration: React.FC = () => {
  const { tab: paramTab } = useParams<{ tab?: string }>();
  const navigate = useNavigate();
  const { storageMode, updateStorageMode } = useAuth();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  const [activeTab, setActiveTab] = useState<'email' | 'sms' | 'whatsapp' | 'database'>(
    (paramTab as any) || 'email'
  );

  const [emailConfig, setEmailConfig] = useState({
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    username: 'admin01.globaltech@gmail.com',
    password: '',
    senderName: 'GlobalTech Notifications',
    senderEmail: 'admin01.globaltech@gmail.com',
    useSslTls: true
  });

  const [smsConfig, setSmsConfig] = useState({
    providerName: 'Twilio / Gateway',
    apiUrl: 'https://api.sms-gateway.com/v1/send',
    apiKey: 'demo_key_84920492',
    senderId: 'GLOBTECH'
  });

  const [whatsappStatus, setWhatsappStatus] = useState<any>({
    mode: 'WEB',
    status: 'DISCONNECTED',
    phoneNumber: '',
    qrCode: '',
    lastConnected: null,
    businessApi: {
      accessToken: '',
      phoneNumberId: '',
      businessAccountId: '',
      verifyToken: 'globaltech_whatsapp_verify_token',
      webhookUrl: 'https://api.globaltech.com/api/whatsapp/webhook'
    }
  });

  const [testingWaBusiness, setTestingWaBusiness] = useState(false);

  const [dbConfig, setDbConfig] = useState({
    dbType: 'PostgreSQL' as 'PostgreSQL' | 'MySQL' | 'MongoDB',
    host: 'localhost',
    port: 5432,
    databaseName: 'scheduler_db',
    username: 'postgres',
    password: '',
    isConnected: false
  });

  const [testingEmail, setTestingEmail] = useState(false);
  const [testingDb, setTestingDb] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (paramTab && ['email', 'sms', 'whatsapp', 'database'].includes(paramTab)) {
      setActiveTab(paramTab as any);
    }
  }, [paramTab]);

  useEffect(() => {
    fetchConfig();
  }, []);

  useEffect(() => {
    let timer: any;
    if (activeTab === 'whatsapp') {
      timer = setInterval(async () => {
        try {
          const res = await api.get('/whatsapp/status');
          setWhatsappStatus((prev: any) => ({ ...prev, ...res.data }));
        } catch (e) {
          // silent error on background poll
        }
      }, 3000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [activeTab]);

  const fetchConfig = async () => {
    try {
      const res = await api.get('/configuration');
      if (res.data.email) setEmailConfig(res.data.email);
      if (res.data.sms) setSmsConfig(res.data.sms);
      if (res.data.whatsapp) setWhatsappStatus(res.data.whatsapp);
      if (res.data.database) setDbConfig(res.data.database);
    } catch (err) {
      toast.error('Failed to load configuration settings');
    }
  };

  const handleSaveEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/configuration', { email: emailConfig });
      toast.success('Email SMTP settings saved successfully');
    } catch (err) {
      toast.error('Failed to save email configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    setTestingEmail(true);
    try {
      const res = await api.post('/configuration/test-email', emailConfig);
      if (res.data.success) {
        toast.success(res.data.message);
      } else {
        toast.error(res.data.message);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'SMTP Connection Test Failed');
    } finally {
      setTestingEmail(false);
    }
  };

  const handleSaveSms = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/configuration', { sms: smsConfig });
      toast.success('SMS Gateway settings saved');
    } catch (err) {
      toast.error('Failed to save SMS settings');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateQR = async () => {
    try {
      toast.info('Initializing WhatsApp Web pairing client...');
      const res = await api.post('/whatsapp/qr');
      if (res.data.qrCode) {
        setWhatsappStatus((prev: any) => ({
          ...prev,
          qrCode: res.data.qrCode,
          status: 'Waiting for Scan'
        }));
        toast.success('QR Code generated! Scan using WhatsApp > Linked Devices.');
      } else {
        toast.info(res.data.status || 'Client initializing. QR code will appear in a moment.');
      }
    } catch (err) {
      toast.error('Failed to initialize WhatsApp QR engine');
    }
  };

  const handleConnectWhatsApp = async () => {
    try {
      toast.info('Starting WhatsApp session connection...');
      const res = await api.post('/whatsapp/connect', { phoneNumber: '+917309871694' });
      if (res.data.success) {
        setWhatsappStatus((prev: any) => ({
          ...prev,
          status: res.data.status || 'CONNECTED',
          phoneNumber: res.data.phoneNumber || prev.phoneNumber,
          qrCode: ''
        }));
        toast.success('WhatsApp session connected!');
      }
    } catch (err) {
      toast.error('Failed to connect WhatsApp session');
    }
  };

  const handleReconnectWhatsApp = async () => {
    try {
      toast.info('Reconnecting WhatsApp session...');
      const res = await api.post('/whatsapp/reconnect');
      toast.success('WhatsApp reconnection initiated');
      fetchConfig();
    } catch (err) {
      toast.error('Failed to reconnect WhatsApp session');
    }
  };

  const handleLogoutWhatsApp = async () => {
    if (!window.confirm('Log out from WhatsApp session? This will clear saved credentials.')) return;
    try {
      await api.post('/whatsapp/logout');
      setWhatsappStatus((prev: any) => ({
        ...prev,
        status: 'DISCONNECTED',
        phoneNumber: '',
        qrCode: '',
        connectionTime: null
      }));
      toast.info('WhatsApp session logged out and cleared.');
    } catch (err) {
      toast.error('Failed to logout WhatsApp session');
    }
  };

  const handleDisconnectWhatsApp = async () => {
    return await handleLogoutWhatsApp();
  };

  const handleTestWhatsAppBusiness = async () => {
    setTestingWaBusiness(true);
    try {
      const res = await api.post('/whatsapp/test-business-api', whatsappStatus.businessApi || {});
      if (res.data.success) {
        toast.success(res.data.message);
        fetchConfig();
      } else {
        toast.error(res.data.error || 'WhatsApp Business API test failed');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to verify WhatsApp Business API');
    } finally {
      setTestingWaBusiness(false);
    }
  };

  const handleTestDatabase = async () => {
    setTestingDb(true);
    try {
      const res = await api.post('/configuration/test-db', dbConfig);
      if (res.data.success) {
        toast.success(res.data.message);
      } else {
        toast.error(res.data.message);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Database ping test failed');
    } finally {
      setTestingDb(false);
    }
  };

  const handleSaveDatabase = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/configuration/database', { ...dbConfig, isConnected: true });
      toast.success('Database configuration saved successfully');
    } catch (err) {
      toast.error('Failed to save database config');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-700/50 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">System Configuration</h1>
          <p className="text-xs opacity-75 mt-1">Configure SMTP, SMS Gateway, WhatsApp Web persistent session, and Storage Mode</p>
        </div>

        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-900/60 border border-slate-700 text-xs font-semibold">
          <Database className="w-3.5 h-3.5 text-indigo-400" />
          <span>Active Storage Mode:</span>
          <span className={`font-extrabold uppercase ${storageMode === 'DATABASE' ? 'text-emerald-400' : 'text-amber-400'}`}>
            {storageMode}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto border-b border-slate-700/60 pb-2">
        <button
          onClick={() => {
            setActiveTab('email');
            navigate('/configuration/email');
          }}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'email' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Mail className="w-4 h-4 text-indigo-400" />
          <span>Email Configuration</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('sms');
            navigate('/configuration/sms');
          }}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'sms' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Smartphone className="w-4 h-4 text-purple-400" />
          <span>SMS Configuration</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('whatsapp');
            navigate('/configuration/whatsapp');
          }}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'whatsapp' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-emerald-400" />
          <span>WhatsApp Web</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('database');
            navigate('/configuration/database');
          }}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'database' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Database className="w-4 h-4 text-amber-400" />
          <span>Database Storage Mode</span>
        </button>
      </div>

      {/* EMAIL CONFIG FORM */}
      {activeTab === 'email' && (
        <form onSubmit={handleSaveEmail} className={`p-6 rounded-2xl border ${themeClasses.card} space-y-6 w-full text-xs`}>
          <div className="flex items-center space-x-2 border-b border-slate-700/50 pb-3">
            <Mail className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold text-base">SMTP Email Server Settings</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block font-semibold uppercase opacity-75 mb-1">SMTP Host</label>
              <input
                type="text"
                value={emailConfig.smtpHost}
                onChange={e => setEmailConfig({ ...emailConfig, smtpHost: e.target.value })}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                placeholder="smtp.gmail.com"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase opacity-75 mb-1">SMTP Port</label>
              <input
                type="number"
                value={emailConfig.smtpPort}
                onChange={e => setEmailConfig({ ...emailConfig, smtpPort: Number(e.target.value) })}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                placeholder="587"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase opacity-75 mb-1">Username / Email</label>
              <input
                type="text"
                value={emailConfig.username}
                onChange={e => setEmailConfig({ ...emailConfig, username: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                placeholder="admin01.globaltech@gmail.com"
              />
            </div>

            <div>
              <PasswordInput
                label="SMTP Password"
                value={emailConfig.password}
                onChange={e => setEmailConfig({ ...emailConfig, password: e.target.value })}
                placeholder="App Password or SMTP Password"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block font-semibold uppercase opacity-75 mb-1">Sender Name</label>
              <input
                type="text"
                value={emailConfig.senderName}
                onChange={e => setEmailConfig({ ...emailConfig, senderName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                placeholder="GlobalTech Notifications"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase opacity-75 mb-1">Sender Email</label>
              <input
                type="email"
                value={emailConfig.senderEmail}
                onChange={e => setEmailConfig({ ...emailConfig, senderEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                placeholder="admin01.globaltech@gmail.com"
              />
            </div>

            <div className="flex items-center space-x-2 pt-6">
              <input
                type="checkbox"
                id="useSsl"
                checked={emailConfig.useSslTls}
                onChange={e => setEmailConfig({ ...emailConfig, useSslTls: e.target.checked })}
                className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="useSsl" className="font-semibold text-xs cursor-pointer">
                Enable SSL / TLS Encryption
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
            <button
              type="button"
              onClick={handleTestEmail}
              disabled={testingEmail}
              className="px-4 py-2 rounded-xl border border-slate-600 hover:border-indigo-400 font-semibold disabled:opacity-50"
            >
              {testingEmail ? 'Verifying SMTP...' : 'Test Connection'}
            </button>

            <button
              type="submit"
              disabled={saving}
              className={`px-5 py-2 rounded-xl font-bold ${themeClasses.accent} shadow-md disabled:opacity-50`}
            >
              {saving ? 'Saving...' : 'Save Configuration'}
            </button>
          </div>
        </form>
      )}

      {/* SMS CONFIG FORM */}
      {activeTab === 'sms' && (
        <form onSubmit={handleSaveSms} className={`p-6 rounded-2xl border ${themeClasses.card} space-y-4 w-full text-xs`}>
          <div className="flex items-center space-x-2 border-b border-slate-700/50 pb-3">
            <Smartphone className="w-5 h-5 text-purple-400" />
            <h2 className="font-bold text-base">SMS Provider API Gateway Settings</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block font-semibold uppercase opacity-75 mb-1">Provider Name</label>
              <input
                type="text"
                value={smsConfig.providerName}
                onChange={e => setSmsConfig({ ...smsConfig, providerName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase opacity-75 mb-1">Sender ID</label>
              <input
                type="text"
                value={smsConfig.senderId}
                onChange={e => setSmsConfig({ ...smsConfig, senderId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase opacity-75 mb-1">API Endpoint URL</label>
              <input
                type="text"
                value={smsConfig.apiUrl}
                onChange={e => setSmsConfig({ ...smsConfig, apiUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-purple-500 font-mono"
              />
            </div>

            <div>
              <PasswordInput
                label="API Key / Secret Token"
                value={smsConfig.apiKey}
                onChange={e => setSmsConfig({ ...smsConfig, apiKey: e.target.value })}
                placeholder="Secret API Token"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-700/50">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-md"
            >
              Save SMS Settings
            </button>
          </div>
        </form>
      )}

      {/* WHATSAPP CONFIGURATION ENGINE */}
      {activeTab === 'whatsapp' && (
        <div className={`p-6 rounded-2xl border ${themeClasses.card} space-y-6 w-full text-xs`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-700/50 pb-3 gap-3">
            <div className="flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-emerald-400" />
              <h2 className="font-bold text-base">WhatsApp Integration Configuration</h2>
            </div>

            {/* Mode Switcher */}
            <div className="flex items-center space-x-2 bg-slate-900/80 p-1 rounded-xl border border-slate-700/80">
              <button
                type="button"
                onClick={async () => {
                  const updated = { ...whatsappStatus, mode: 'WEB' };
                  setWhatsappStatus(updated);
                  await api.put('/configuration', { whatsapp: updated });
                  toast.info('Switched to WhatsApp Web Engine');
                }}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${
                  (whatsappStatus.mode || 'WEB') === 'WEB'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                WhatsApp Web
              </button>

              <button
                type="button"
                onClick={async () => {
                  const updated = { ...whatsappStatus, mode: 'BUSINESS_API' };
                  setWhatsappStatus(updated);
                  await api.put('/configuration', { whatsapp: updated });
                  toast.info('Switched to WhatsApp Business API');
                }}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${
                  whatsappStatus.mode === 'BUSINESS_API'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                WhatsApp Business API
              </button>
            </div>
          </div>

          {(whatsappStatus.mode || 'WEB') === 'WEB' ? (
            /* WHATSAPP WEB MODE */
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs uppercase opacity-75">Engine: whatsapp-web.js (LocalAuth)</span>
                <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase ${
                  whatsappStatus.status === 'CONNECTED' || whatsappStatus.status === 'Ready'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : whatsappStatus.status === 'Waiting for Scan' || whatsappStatus.status === 'PAIRING'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : whatsappStatus.status === 'Authenticating'
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}>
                  Status: {whatsappStatus.status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-4">
                  <p className="opacity-80">
                    Scan the QR code with WhatsApp (Linked Devices). Sessions persist automatically across server restarts using LocalAuth.
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
                      <span className="text-[10px] uppercase font-bold opacity-60">Connected Number:</span>
                      <p className="font-mono text-sm font-bold text-emerald-400">
                        {whatsappStatus.phoneNumber || 'Not Linked'}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
                      <span className="text-[10px] uppercase font-bold opacity-60">Connection Timestamp:</span>
                      <p className="font-mono text-[11px] font-semibold text-slate-300 truncate">
                        {whatsappStatus.connectionTime ? new Date(whatsappStatus.connectionTime).toLocaleTimeString() : 'N/A'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleGenerateQR}
                      className="px-3.5 py-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 font-bold flex items-center space-x-1.5"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>Generate QR Code</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleConnectWhatsApp}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center space-x-1.5 shadow-md"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Connect Session</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleReconnectWhatsApp}
                      className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center space-x-1.5 shadow-md"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Reconnect</span>
                    </button>

                    {(whatsappStatus.status === 'CONNECTED' || whatsappStatus.status === 'Ready' || whatsappStatus.phoneNumber) && (
                      <button
                        type="button"
                        onClick={handleLogoutWhatsApp}
                        className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center space-x-1.5 shadow-md"
                      >
                        <Power className="w-4 h-4" />
                        <span>Logout / Disconnect</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => fetchConfig()}
                      className="px-3.5 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 font-semibold"
                    >
                      Refresh Status
                    </button>
                  </div>
                </div>

                {/* QR Code Display Container */}
                <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 min-h-[220px]">
                  {whatsappStatus.qrCode ? (
                    <>
                      <img src={whatsappStatus.qrCode} alt="WhatsApp QR Code" className="w-48 h-48 rounded-xl shadow-lg border border-slate-700 bg-white p-2" />
                      <span className="text-[10px] font-semibold text-amber-300 animate-pulse">
                        Scan with WhatsApp &gt; Linked Devices
                      </span>
                    </>
                  ) : whatsappStatus.status === 'CONNECTED' || whatsappStatus.status === 'Ready' ? (
                    <div className="text-center space-y-2">
                      <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                      <p className="font-bold text-emerald-300">WhatsApp Web Engine Connected!</p>
                      <p className="font-mono text-xs text-slate-300">{whatsappStatus.phoneNumber}</p>
                      <p className="text-[11px] opacity-70">Session active & ready for broadcasts.</p>
                    </div>
                  ) : whatsappStatus.status === 'Authenticating' ? (
                    <div className="text-center space-y-2">
                      <RefreshCw className="w-10 h-10 text-blue-400 mx-auto animate-spin" />
                      <p className="font-bold text-blue-300">Authenticating WhatsApp Session...</p>
                    </div>
                  ) : (
                    <div className="text-center space-y-2 opacity-60">
                      <QrCode className="w-12 h-12 mx-auto text-slate-400" />
                      <p>Click "Generate QR Code" to pair device</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* WHATSAPP BUSINESS API MODE */
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSaving(true);
                try {
                  await api.put('/configuration', { whatsapp: whatsappStatus });
                  toast.success('WhatsApp Business API settings saved successfully');
                } catch (err) {
                  toast.error('Failed to save WhatsApp Business API configuration');
                } finally {
                  setSaving(false);
                }
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="col-span-2">
                  <PasswordInput
                    label="System User Permanent Access Token"
                    value={whatsappStatus.businessApi?.accessToken || ''}
                    onChange={(e) =>
                      setWhatsappStatus({
                        ...whatsappStatus,
                        businessApi: { ...whatsappStatus.businessApi, accessToken: e.target.value }
                      })
                    }
                    placeholder="EAAG..."
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Phone Number ID</label>
                  <input
                    type="text"
                    value={whatsappStatus.businessApi?.phoneNumberId || ''}
                    onChange={(e) =>
                      setWhatsappStatus({
                        ...whatsappStatus,
                        businessApi: { ...whatsappStatus.businessApi, phoneNumberId: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-emerald-500 font-mono"
                    placeholder="1092840192841"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">WhatsApp Business Account ID</label>
                  <input
                    type="text"
                    value={whatsappStatus.businessApi?.businessAccountId || ''}
                    onChange={(e) =>
                      setWhatsappStatus({
                        ...whatsappStatus,
                        businessApi: { ...whatsappStatus.businessApi, businessAccountId: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-emerald-500 font-mono"
                    placeholder="9012840192841"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Webhook Verify Token</label>
                  <input
                    type="text"
                    value={whatsappStatus.businessApi?.verifyToken || ''}
                    onChange={(e) =>
                      setWhatsappStatus({
                        ...whatsappStatus,
                        businessApi: { ...whatsappStatus.businessApi, verifyToken: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-emerald-500 font-mono"
                    placeholder="globaltech_whatsapp_verify_token"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Webhook Callback URL</label>
                  <input
                    type="text"
                    value={whatsappStatus.businessApi?.webhookUrl || ''}
                    onChange={(e) =>
                      setWhatsappStatus({
                        ...whatsappStatus,
                        businessApi: { ...whatsappStatus.businessApi, webhookUrl: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-emerald-500 font-mono"
                    placeholder="https://api.globaltech.com/api/whatsapp/webhook"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                <button
                  type="button"
                  onClick={handleTestWhatsAppBusiness}
                  disabled={testingWaBusiness}
                  className="px-4 py-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 font-bold disabled:opacity-50"
                >
                  {testingWaBusiness ? 'Verifying Meta Credentials...' : 'Test Meta Connection'}
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md disabled:opacity-50 flex items-center space-x-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save API Configuration'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* DATABASE CONFIG FORM */}
      {activeTab === 'database' && (
        <form onSubmit={handleSaveDatabase} className={`p-6 rounded-2xl border ${themeClasses.card} space-y-6 w-full text-xs`}>
          <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-amber-400" />
              <h2 className="font-bold text-base">Database Storage Engine Configuration</h2>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs opacity-75">Switch Storage Mode:</span>
              <button
                type="button"
                onClick={() => updateStorageMode(storageMode === 'JSON' ? 'DATABASE' : 'JSON')}
                className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                  storageMode === 'DATABASE' ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'
                }`}
              >
                Use {storageMode === 'JSON' ? 'Database Mode' : 'JSON Mode'}
              </button>
            </div>
          </div>

          <div>
            <label className="block font-semibold uppercase opacity-75 mb-1">Supported Database Engine</label>
            <div className="grid grid-cols-3 gap-3">
              {(['PostgreSQL', 'MySQL', 'MongoDB'] as const).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setDbConfig({ ...dbConfig, dbType: type })}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                    dbConfig.dbType === type
                      ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                      : 'border-slate-700 bg-slate-900/50 opacity-70'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block font-semibold uppercase opacity-75 mb-1">Host</label>
              <input
                type="text"
                value={dbConfig.host}
                onChange={e => setDbConfig({ ...dbConfig, host: e.target.value })}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase opacity-75 mb-1">Port</label>
              <input
                type="number"
                value={dbConfig.port}
                onChange={e => setDbConfig({ ...dbConfig, port: Number(e.target.value) })}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase opacity-75 mb-1">Database Name</label>
              <input
                type="text"
                value={dbConfig.databaseName}
                onChange={e => setDbConfig({ ...dbConfig, databaseName: e.target.value })}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase opacity-75 mb-1">Username</label>
              <input
                type="text"
                value={dbConfig.username}
                onChange={e => setDbConfig({ ...dbConfig, username: e.target.value })}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <PasswordInput
                label="Database Password"
                value={dbConfig.password}
                onChange={e => setDbConfig({ ...dbConfig, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
            <button
              type="button"
              onClick={handleTestDatabase}
              disabled={testingDb}
              className="px-4 py-2 rounded-xl border border-slate-600 hover:border-amber-400 font-semibold disabled:opacity-50"
            >
              {testingDb ? 'Ping Testing...' : 'Test Connection'}
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-md disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Connection'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
