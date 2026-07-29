import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import {
  Smartphone,
  Plus,
  RefreshCw,
  QrCode,
  Power,
  Trash2,
  Users,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Search,
  Download,
  X,
  Send,
  Eye
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export interface WhatsAppAccount {
  id: string;
  accountName: string;
  sessionId: string;
  description?: string;
  connectedPhoneNumber?: string;
  displayName?: string;
  profilePicUrl?: string;
  status: 'CONNECTED' | 'DISCONNECTED' | 'PAIRING' | 'Waiting for Scan' | 'Authenticating' | 'Ready' | 'Error';
  qrCode?: string;
  lastConnected?: string | null;
  totalContacts?: number;
  totalGroups?: number;
  createdAt: string;
}

export const WhatsAppAccounts: React.FC = () => {
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  const [accounts, setAccounts] = useState<WhatsAppAccount[]>([]);
  const [loading, setLoading] = useState(true);

  // Stats
  const [stats, setStats] = useState<any>({
    totalAccounts: 0,
    connectedAccounts: 0,
    disconnectedAccounts: 0,
    totalContacts: 0,
    totalGroups: 0,
    messagesSentToday: 0
  });

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAccName, setNewAccName] = useState('');
  const [newAccDesc, setNewAccDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // QR Modal
  const [activeQrSession, setActiveQrSession] = useState<WhatsAppAccount | null>(null);

  // Contacts / Groups Viewers
  const [viewerAccount, setViewerAccount] = useState<WhatsAppAccount | null>(null);
  const [activeViewTab, setActiveViewTab] = useState<'contacts' | 'groups'>('contacts');
  const [contacts, setContacts] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [selectedGroupMembers, setSelectedGroupMembers] = useState<any[] | null>(null);
  const [selectedGroupName, setSelectedGroupName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchAccounts();
    fetchStats();
  }, []);

  // Poll active QR modal status
  useEffect(() => {
    let timer: any;
    if (activeQrSession) {
      // If already connected, do not poll, let the user close it or just return
      if (activeQrSession.status === 'CONNECTED' || activeQrSession.status === 'Ready') {
        return;
      }

      timer = setInterval(async () => {
        try {
          const res = await api.get(`/whatsapp/status/${activeQrSession.sessionId}`);
          if (res.data) {
            setActiveQrSession(res.data);
            if (res.data.status === 'CONNECTED' || res.data.status === 'Ready') {
              toast.success(`Session ${res.data.accountName} connected successfully!`);
              fetchAccounts();
              // Auto close the modal after a short delay so the user sees the success state
              setTimeout(() => {
                setActiveQrSession(null);
              }, 2000);
            }
          }
        } catch (e) {
          // ignore
        }
      }, 3000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [activeQrSession?.sessionId, activeQrSession?.status]);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/whatsapp/accounts');
      setAccounts(res.data || []);
    } catch (err) {
      toast.error('Failed to load WhatsApp accounts');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await api.get('/whatsapp/dashboard');
      setStats(res.data || {});
    } catch (err) {
      // ignore
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim()) return toast.error('Account Name is required');
    setSubmitting(true);
    try {
      const res = await api.post('/whatsapp/accounts', {
        accountName: newAccName,
        description: newAccDesc
      });
      toast.success(`Account "${res.data.accountName}" created successfully!`);
      setShowAddModal(false);
      setNewAccName('');
      setNewAccDesc('');
      fetchAccounts();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to create WhatsApp account');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConnectSession = async (account: WhatsAppAccount) => {
    try {
      toast.info(`Initializing session for ${account.accountName}...`);
      setActiveQrSession(account);
      const res = await api.post(`/whatsapp/connect/${account.sessionId}`);
      if (res.data) {
        setActiveQrSession(prev => prev ? { ...prev, ...res.data } : account);
      }
    } catch (err) {
      toast.error('Failed to connect WhatsApp session');
    }
  };

  const handleSyncSession = async (sessionId: string) => {
    try {
      toast.info('Synchronizing contacts & groups...');
      await api.post(`/whatsapp/sync/${sessionId}`);
      toast.success('Synchronization complete!');
      fetchAccounts();
      fetchStats();
    } catch (err) {
      toast.error('Failed to sync session data');
    }
  };

  const handleLogoutSession = async (account: WhatsAppAccount) => {
    if (!window.confirm(`Log out WhatsApp session for ${account.accountName}?`)) return;
    try {
      await api.post(`/whatsapp/disconnect/${account.sessionId}`);
      toast.info(`Session ${account.accountName} disconnected.`);
      fetchAccounts();
    } catch (err) {
      toast.error('Failed to logout session');
    }
  };

  const handleDeleteAccount = async (id: string) => {
    if (!window.confirm('Delete this WhatsApp account? This will clear session data.')) return;
    try {
      await api.delete(`/whatsapp/accounts/${id}`);
      toast.success('WhatsApp account deleted.');
      fetchAccounts();
    } catch (err) {
      toast.error('Failed to delete account');
    }
  };

  const openContactsViewer = async (account: WhatsAppAccount) => {
    setViewerAccount(account);
    setActiveViewTab('contacts');
    setSelectedGroupMembers(null);
    try {
      const resC = await api.get(`/whatsapp/contacts/${account.sessionId}`);
      setContacts(resC.data || []);
      const resG = await api.get(`/whatsapp/groups/${account.sessionId}`);
      setGroups(resG.data || []);
    } catch (err) {
      toast.error('Failed to fetch account data');
    }
  };

  const openGroupsViewer = async (account: WhatsAppAccount) => {
    setViewerAccount(account);
    setActiveViewTab('groups');
    setSelectedGroupMembers(null);
    try {
      const resC = await api.get(`/whatsapp/contacts/${account.sessionId}`);
      setContacts(resC.data || []);
      const resG = await api.get(`/whatsapp/groups/${account.sessionId}`);
      setGroups(resG.data || []);
    } catch (err) {
      toast.error('Failed to fetch account data');
    }
  };

  const fetchMembers = async (groupId: string, groupName: string) => {
    try {
      const res = await api.get(`/whatsapp/groups/any/${groupId}/members`);
      setSelectedGroupMembers(res.data || []);
      setSelectedGroupName(groupName);
    } catch (err) {
      toast.error('Failed to fetch group members');
    }
  };

  const exportCSV = (data: any[], filename: string) => {
    if (!data.length) return toast.info('No data to export');
    const keys = Object.keys(data[0]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [keys.join(','), ...data.map(item => keys.map(k => `"${item[k] || ''}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 w-full min-h-screen text-slate-100">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight flex items-center space-x-2">
            <Smartphone className="w-6 h-6 text-emerald-400" />
            <span>Multi-User WhatsApp Accounts</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage multiple independent WhatsApp lines simultaneously with persistent LocalAuth sessions.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              fetchAccounts();
              fetchStats();
            }}
            className="px-3.5 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-semibold flex items-center space-x-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center space-x-2 shadow-lg shadow-emerald-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add WhatsApp Account</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className={`p-4 rounded-2xl ${themeClasses.card} border border-slate-800 space-y-1`}>
          <span className="text-[10px] uppercase font-bold opacity-60">Total Accounts</span>
          <p className="text-xl font-extrabold text-white">{stats.totalAccounts || accounts.length}</p>
        </div>
        <div className={`p-4 rounded-2xl ${themeClasses.card} border border-slate-800 space-y-1`}>
          <span className="text-[10px] uppercase font-bold opacity-60">Connected</span>
          <p className="text-xl font-extrabold text-emerald-400">{stats.connectedAccounts || 0}</p>
        </div>
        <div className={`p-4 rounded-2xl ${themeClasses.card} border border-slate-800 space-y-1`}>
          <span className="text-[10px] uppercase font-bold opacity-60">Disconnected</span>
          <p className="text-xl font-extrabold text-rose-400">{stats.disconnectedAccounts || 0}</p>
        </div>
        <div className={`p-4 rounded-2xl ${themeClasses.card} border border-slate-800 space-y-1`}>
          <span className="text-[10px] uppercase font-bold opacity-60">Synced Contacts</span>
          <p className="text-xl font-extrabold text-indigo-400">{stats.totalContacts || 0}</p>
        </div>
        <div className={`p-4 rounded-2xl ${themeClasses.card} border border-slate-800 space-y-1`}>
          <span className="text-[10px] uppercase font-bold opacity-60">Synced Groups</span>
          <p className="text-xl font-extrabold text-amber-400">{stats.totalGroups || 0}</p>
        </div>
        <div className={`p-4 rounded-2xl ${themeClasses.card} border border-slate-800 space-y-1`}>
          <span className="text-[10px] uppercase font-bold opacity-60">Sent Today</span>
          <p className="text-xl font-extrabold text-purple-400">{stats.messagesSentToday || 0}</p>
        </div>
      </div>

      {/* Main Accounts Table */}
      <div className={`rounded-2xl ${themeClasses.card} border border-slate-800 overflow-hidden shadow-xl`}>
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="font-extrabold text-sm text-slate-200 uppercase tracking-wider">
            Connected WhatsApp Lines ({accounts.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/60 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <th className="p-4">Account & Session</th>
                <th className="p-4">Mobile & Name</th>
                <th className="p-4">Status</th>
                <th className="p-4">Contacts</th>
                <th className="p-4">Groups</th>
                <th className="p-4">Last Connected</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center opacity-60">
                    Loading WhatsApp accounts...
                  </td>
                </tr>
              ) : accounts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center opacity-60">
                    No WhatsApp accounts configured. Click "Add WhatsApp Account" to start.
                  </td>
                </tr>
              ) : (
                accounts.map(acc => (
                  <tr key={acc.id} className="hover:bg-slate-800/40 transition-all">
                    <td className="p-4 space-y-1">
                      <div className="font-bold text-slate-100 flex items-center space-x-2">
                        <Smartphone className="w-4 h-4 text-emerald-400" />
                        <span>{acc.accountName}</span>
                      </div>
                      <span className="font-mono text-[10px] text-indigo-400 opacity-80">{acc.sessionId}</span>
                    </td>

                    <td className="p-4 space-y-1">
                      <p className="font-mono font-bold text-emerald-400">{acc.connectedPhoneNumber || 'Not Linked'}</p>
                      <p className="text-[11px] opacity-70">{acc.displayName || 'Unauthenticated'}</p>
                    </td>

                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                        acc.status === 'CONNECTED' || acc.status === 'Ready'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : acc.status === 'Waiting for Scan' || acc.status === 'PAIRING'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      }`}>
                        {acc.status}
                      </span>
                    </td>

                    <td className="p-4 font-mono font-bold text-indigo-300">
                      {acc.totalContacts || 0}
                    </td>

                    <td className="p-4 font-mono font-bold text-amber-300">
                      {acc.totalGroups || 0}
                    </td>

                    <td className="p-4 text-[11px] opacity-70">
                      {acc.lastConnected ? new Date(acc.lastConnected).toLocaleString() : 'N/A'}
                    </td>

                    <td className="p-4 text-right space-x-1.5">
                      <button
                        onClick={() => handleConnectSession(acc)}
                        title="Connect / Generate QR Code"
                        className="p-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-all"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleSyncSession(acc.sessionId)}
                        title="Synchronize Contacts & Groups"
                        className="p-2 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 transition-all"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => openContactsViewer(acc)}
                        title="View Contacts"
                        className="p-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/30 transition-all"
                      >
                        <Users className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => openGroupsViewer(acc)}
                        title="View Groups"
                        className="p-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-all"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>

                      {(acc.status === 'CONNECTED' || acc.status === 'Ready' || acc.connectedPhoneNumber) && (
                        <button
                          onClick={() => handleLogoutSession(acc)}
                          title="Logout Session"
                          className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition-all"
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        onClick={() => handleDeleteAccount(acc.id)}
                        title="Delete Account"
                        className="p-2 rounded-lg bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-rose-300 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New WhatsApp Account Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className={`w-full max-w-md p-6 rounded-2xl ${themeClasses.card} border border-slate-800 shadow-2xl space-y-4`}>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-extrabold text-sm text-slate-100 flex items-center space-x-2">
                <Plus className="w-4 h-4 text-emerald-400" />
                <span>Add New WhatsApp Line</span>
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold mb-1 opacity-80">Account Name *</label>
                <input
                  type="text"
                  placeholder="e.g. GlobalTech Sales, Support, Marketing"
                  value={newAccName}
                  onChange={e => setNewAccName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 focus:outline-none focus:border-emerald-500 text-slate-100 font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block font-bold mb-1 opacity-80">Description / Remarks</label>
                <textarea
                  placeholder="Line purpose, assigned agent, or department details..."
                  value={newAccDesc}
                  onChange={e => setNewAccDesc(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 focus:outline-none focus:border-emerald-500 text-slate-100 font-medium resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-600/20"
                >
                  {submitting ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Pairing Modal */}
      {activeQrSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className={`w-full max-w-md p-6 rounded-2xl ${themeClasses.card} border border-slate-800 shadow-2xl space-y-4 text-center`}>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-left">
              <div>
                <h3 className="font-extrabold text-sm text-slate-100 flex items-center space-x-2">
                  <QrCode className="w-4 h-4 text-emerald-400" />
                  <span>Pair Session: {activeQrSession.accountName}</span>
                </h3>
                <p className="text-[10px] font-mono text-indigo-400">{activeQrSession.sessionId}</p>
              </div>
              <button onClick={() => setActiveQrSession(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center min-h-[220px] space-y-3">
              {activeQrSession.qrCode ? (
                <>
                  <img src={activeQrSession.qrCode} alt="WhatsApp QR Code" className="w-48 h-48 rounded-xl bg-white p-2 border border-slate-700 shadow-lg" />
                  <span className="text-[11px] font-bold text-amber-300 animate-pulse">
                    Scan with WhatsApp &gt; Linked Devices
                  </span>
                </>
              ) : activeQrSession.status === 'CONNECTED' || activeQrSession.status === 'Ready' ? (
                <div className="space-y-2">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <p className="font-bold text-emerald-300">Session Connected & Persisted!</p>
                  <p className="font-mono text-xs text-slate-300">{activeQrSession.connectedPhoneNumber}</p>
                </div>
              ) : (
                <div className="space-y-2 opacity-70">
                  <RefreshCw className="w-8 h-8 text-indigo-400 mx-auto animate-spin" />
                  <p className="text-xs font-semibold">Generating QR Code for {activeQrSession.accountName}...</p>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center text-xs pt-2">
              <span className="opacity-60">Status: <b className="text-emerald-400">{activeQrSession.status}</b></span>
              <button
                onClick={() => setActiveQrSession(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold text-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contacts / Groups Viewer Drawer Modal */}
      {viewerAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className={`w-full max-w-4xl max-h-[85vh] p-6 rounded-2xl ${themeClasses.card} border border-slate-800 shadow-2xl flex flex-col space-y-4`}>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-100 flex items-center space-x-2">
                  <Smartphone className="w-5 h-5 text-emerald-400" />
                  <span>Synchronized Data: {viewerAccount.accountName}</span>
                </h3>
                <p className="text-xs font-mono text-indigo-400">{viewerAccount.connectedPhoneNumber || viewerAccount.sessionId}</p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => exportCSV(activeViewTab === 'contacts' ? contacts : groups, `${viewerAccount.accountName}_${activeViewTab}`)}
                  className="px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs font-semibold flex items-center space-x-1.5 text-emerald-400"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>

                <button onClick={() => setViewerAccount(null)} className="text-slate-400 hover:text-white p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Sub-tabs */}
            <div className="flex items-center space-x-3 border-b border-slate-800 pb-2">
              <button
                onClick={() => setActiveViewTab('contacts')}
                className={`px-4 py-2 rounded-xl font-bold text-xs transition-all ${
                  activeViewTab === 'contacts' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Contacts ({contacts.length})
              </button>

              <button
                onClick={() => setActiveViewTab('groups')}
                className={`px-4 py-2 rounded-xl font-bold text-xs transition-all ${
                  activeViewTab === 'groups' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Groups ({groups.length})
              </button>
            </div>

            {/* Viewer Content */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              <div className="relative mb-2">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                <input
                  type="text"
                  placeholder={activeViewTab === 'contacts' ? "Search contacts by name or number..." : "Search groups by name..."}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100"
                />
              </div>

              {activeViewTab === 'contacts' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {contacts
                    .filter(c => (c.contactName || '').toLowerCase().includes(searchQuery.toLowerCase()) || (c.whatsappNumber || '').includes(searchQuery))
                    .map((c, i) => (
                      <div key={i} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                        <p className="font-bold text-xs text-slate-100 truncate">{c.contactName}</p>
                        <p className="font-mono text-[11px] text-emerald-400 font-semibold">{c.whatsappNumber}</p>
                        <div className="flex items-center space-x-2 text-[10px] opacity-60">
                          {c.isBusiness && <span className="bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded">Business</span>}
                          <span>Updated: {new Date(c.lastUpdated).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {groups
                    .filter(g => (g.groupName || '').toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((g, i) => (
                    <div key={i} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 flex justify-between items-start">
                      <div>
                        <p className="font-bold text-xs text-slate-100">{g.groupName}</p>
                        <p className="text-[11px] text-indigo-400 font-semibold">{g.totalMembers} Members</p>
                        <p className="text-[10px] opacity-60 font-mono truncate">{g.groupJid}</p>
                      </div>

                      <button
                        onClick={() => fetchMembers(g.id, g.groupName)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px]"
                      >
                        View Members
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Members Drawer */}
              {selectedGroupMembers && (
                <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <h4 className="font-bold text-xs text-emerald-400">Members of {selectedGroupName}</h4>
                    <button onClick={() => setSelectedGroupMembers(null)} className="text-slate-400 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {selectedGroupMembers.map((m, idx) => (
                      <div key={idx} className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono">
                        <p className="font-bold text-slate-200">{m.mobileNumber}</p>
                        {m.isAdmin && <span className="text-[9px] text-amber-400 font-bold uppercase">Group Admin</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
