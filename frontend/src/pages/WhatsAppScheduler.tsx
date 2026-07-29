import React, { useEffect, useState, useMemo } from 'react';
import api from '../services/api';
import { WhatsAppScheduler, Template, Contact } from '../types';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-toastify';
import { MessageSquare, Send, Plus, Play, Pause, RotateCcw, Trash2, X, Image as ImageIcon, FileText, Music, Video, Sparkles, Tag, Clock } from 'lucide-react';

export const WhatsAppSchedulerPage: React.FC = () => {
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  const [schedulers, setSchedulers] = useState<WhatsAppScheduler[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    sessionId: 'session_primary',
    recipient: '',
    contactGroup: '',
    message: '',
    templateId: '',
    mediaUrl: '',
    mediaType: 'none' as 'none' | 'image' | 'video' | 'pdf' | 'excel' | 'word' | 'audio' | 'zip',
    caption: '',
    priority: 'High' as 'High' | 'Normal' | 'Low',
    scheduleType: 'Quick Send',
    cronExpression: '*/5 * * * *',
    startDate: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resSched, resTemplates, resContacts, resAcc] = await Promise.all([
        api.get('/whatsapp-schedulers'),
        api.get('/templates?type=whatsapp'),
        api.get('/contacts'),
        api.get('/whatsapp/accounts')
      ]);
      setSchedulers(resSched.data);
      setTemplates(resTemplates.data);
      setContacts(resContacts.data);
      setAccounts(resAcc.data || []);
      if (resAcc.data?.[0]?.sessionId) {
        setFormData(prev => ({ ...prev, sessionId: resAcc.data[0].sessionId }));
      }
    } catch (err) {
      toast.error('Failed to load WhatsApp schedulers data');
    } finally {
      setLoading(false);
    }
  };

  const contactGroups = useMemo(() => {
    const groups = new Set<string>();
    contacts.forEach(c => {
      if (c.group) groups.add(c.group);
    });
    return Array.from(groups);
  }, [contacts]);

  const handleSelectTemplate = (templateId: string) => {
    const tpl = templates.find(t => t.id === templateId);
    if (tpl) {
      setFormData(prev => ({
        ...prev,
        templateId,
        message: tpl.message
      }));
    }
  };

  const handleGroupSelect = (groupName: string) => {
    if (!groupName) return;
    const groupMobiles = contacts
      .filter(c => c.group === groupName && c.mobileNumber)
      .map(c => `${c.countryCode || '+91'}${c.mobileNumber}`)
      .join(', ');

    setFormData(prev => ({
      ...prev,
      contactGroup: groupName,
      recipient: groupMobiles ? groupMobiles : prev.recipient
    }));
  };

  const insertVariable = (varName: string) => {
    setFormData(prev => ({
      ...prev,
      message: prev.message + ` {{${varName}}}`
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/whatsapp-schedulers', formData);
      toast.success('WhatsApp Job scheduled successfully');
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to create WhatsApp job');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendNowDirect = async () => {
    if (!formData.recipient || !formData.message) {
      toast.error('Recipient phone and message body are required for instant send');
      return;
    }
    setSubmitting(true);
    try {
      toast.info('Dispatching WhatsApp message now...');
      const res = await api.post('/whatsapp/send', {
        recipient: formData.recipient,
        message: formData.message,
        mediaUrl: formData.mediaUrl,
        mediaType: formData.mediaType,
        caption: formData.caption,
        schedulerName: formData.title || 'Manual Instant Broadcast'
      });
      if (res.data.success) {
        toast.success('WhatsApp message dispatched successfully!');
        setShowModal(false);
        fetchData();
      } else {
        toast.error(res.data.error || 'Failed to send WhatsApp message');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to send WhatsApp message');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickSend = async (id: string) => {
    try {
      toast.info('Dispatching WhatsApp message...');
      await api.post(`/whatsapp-schedulers/${id}/quick-send`);
      toast.success('WhatsApp message dispatched');
      fetchData();
    } catch (err) {
      toast.error('Failed to send WhatsApp message');
    }
  };

  const handleStatusToggle = async (id: string, action: 'pause' | 'resume' | 'retry') => {
    try {
      await api.post(`/whatsapp-schedulers/${id}/status`, { action });
      toast.success(`WhatsApp job ${action}d`);
      fetchData();
    } catch (err) {
      toast.error('Status update failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete WhatsApp job?')) return;
    try {
      await api.delete(`/whatsapp-schedulers/${id}`);
      toast.success('Job deleted');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete job');
    }
  };

  const columns = useMemo<ColumnDef<WhatsAppScheduler>[]>(() => [
    {
      accessorKey: 'title',
      header: 'Broadcast Title',
      cell: info => <span className="font-bold text-white">{info.getValue<string>() || 'Untitled Job'}</span>
    },
    {
      accessorKey: 'recipient',
      header: 'Recipient Mobile(s)',
      cell: info => <span className="font-mono font-semibold text-emerald-400">{info.getValue<string>()}</span>
    },
    {
      accessorKey: 'message',
      header: 'Message Body',
      cell: info => <span className="opacity-80 font-medium">{info.getValue<string>()}</span>
    },
    {
      accessorKey: 'mediaType',
      header: 'Media Attachment',
      cell: info => {
        const val = info.getValue<string>();
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] uppercase font-bold bg-slate-800 text-slate-300 border border-slate-700">
            {val || 'None'}
          </span>
        );
      }
    },
    {
      accessorKey: 'scheduleType',
      header: 'Schedule Type',
      cell: info => (
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
          {info.getValue<string>()}
        </span>
      )
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: info => {
        const val = info.getValue<string>();
        return (
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
            val === 'Completed' ? 'bg-emerald-500/20 text-emerald-300' :
            val === 'Running' ? 'bg-blue-500/20 text-blue-300' :
            val === 'Failed' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
          }`}>
            {val}
          </span>
        );
      }
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => handleQuickSend(item.id)}
              className="p-1 rounded-lg hover:bg-slate-700/50 text-emerald-400"
              title="Quick Send Now"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
            {item.status === 'Running' || item.status === 'Pending' ? (
              <button
                onClick={() => handleStatusToggle(item.id, 'pause')}
                className="p-1 rounded-lg hover:bg-slate-700/50 text-amber-400"
                title="Pause Scheduler"
              >
                <Pause className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={() => handleStatusToggle(item.id, 'resume')}
                className="p-1 rounded-lg hover:bg-slate-700/50 text-blue-400"
                title="Resume Scheduler"
              >
                <Play className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => handleStatusToggle(item.id, 'retry')}
              className="p-1 rounded-lg hover:bg-slate-700/50 text-cyan-400"
              title="Retry Failed Message"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleDelete(item.id)}
              className="p-1 rounded-lg hover:bg-slate-700/50 text-rose-400"
              title="Delete Scheduler"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      }
    }
  ], []);

  return (
    <div className="space-y-6 w-full">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-700/50 pb-4 w-full">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">WhatsApp Scheduler Engine</h1>
          <p className="text-xs opacity-75 mt-1">Schedule text & media broadcasts via WhatsApp Web or WhatsApp Business API</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className={`px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center space-x-1.5 shadow-md`}
        >
          <Plus className="w-4 h-4" />
          <span>Create WhatsApp Scheduler</span>
        </button>
      </div>

      <DataTable
        title="WhatsApp Schedulers Queue"
        columns={columns}
        data={schedulers}
        onAddClick={() => setShowModal(true)}
        addLabel="WhatsApp Job"
      />

      {/* Comprehensive Modal Form */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className={`w-11/12 lg:w-4/5 rounded-2xl p-6 border ${themeClasses.card} shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto`}>
            <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
              <div className="flex items-center space-x-2">
                <MessageSquare className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-lg">Create WhatsApp Broadcast</h3>
              </div>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-slate-800">
                <X className="w-5 h-5 opacity-70" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1 text-emerald-400">Send From (Connected Line) *</label>
                  <select
                    value={formData.sessionId}
                    onChange={e => setFormData({ ...formData, sessionId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-emerald-500/50 focus:outline-none font-bold text-emerald-300"
                  >
                    {accounts.length === 0 ? (
                      <option value="session_primary">GlobalTech Main Line (+917309871694)</option>
                    ) : (
                      accounts.map(acc => (
                        <option key={acc.sessionId} value={acc.sessionId}>
                          {acc.accountName} ({acc.connectedPhoneNumber || acc.status})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Job Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-emerald-500"
                    placeholder="Weekly WhatsApp Promotion"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Contact Group Pick</label>
                  <select
                    value={formData.contactGroup}
                    onChange={e => handleGroupSelect(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">Select Contact Group (Optional)</option>
                    {contactGroups.map(grp => (
                      <option key={grp} value={grp}>{grp}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Recipient Mobile Number(s)</label>
                  <input
                    type="text"
                    value={formData.recipient}
                    onChange={e => setFormData({ ...formData, recipient: e.target.value })}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-emerald-500 font-mono"
                    placeholder="+919811223344, +919026960610"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Template Choice</label>
                  <select
                    value={formData.templateId}
                    onChange={e => handleSelectTemplate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">No Template (Custom Message)</option>
                    {templates.map(t => (
                      <option key={t.id} value={t.id}>{t.templateName}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Message Body & Variable Injectors */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold uppercase opacity-75">Message Body</label>
                  <div className="flex items-center space-x-1">
                    <span className="text-[10px] opacity-60">Insert Variable:</span>
                    {['name', 'date', 'company', 'mobile'].map(v => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => insertVariable(v)}
                        className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-mono hover:bg-indigo-500/40"
                      >
                        &#123;&#123;{v}&#125;&#125;
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={4}
                  value={formData.message}
                  onChange={e => setFormData({ ...formData, message: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-emerald-500"
                  placeholder="Hi {{name}}! Explore our latest catalogue on WhatsApp. Scheduled for {{date}} from {{company}}."
                />
              </div>

              {/* Media & Schedule Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Media Type</label>
                  <select
                    value={formData.mediaType}
                    onChange={e => setFormData({ ...formData, mediaType: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="none">None (Text Only)</option>
                    <option value="image">Image (JPG/PNG/WEBP)</option>
                    <option value="video">Video (MP4)</option>
                    <option value="pdf">PDF Document</option>
                    <option value="excel">Excel Document</option>
                    <option value="word">Word Document</option>
                    <option value="audio">Audio File (MP3)</option>
                    <option value="zip">ZIP Archive</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Media URL / Path</label>
                  <input
                    type="text"
                    value={formData.mediaUrl}
                    onChange={e => setFormData({ ...formData, mediaUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-emerald-500 font-mono"
                    placeholder="https://example.com/catalogue.pdf"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Schedule Type</label>
                  <select
                    value={formData.scheduleType}
                    onChange={e => setFormData({ ...formData, scheduleType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Quick Send">Quick Send (Immediate)</option>
                    <option value="Specific Date & Time">Specific Date & Time</option>
                    <option value="Every 5 Minutes">Every 5 Minutes</option>
                    <option value="Every 10 Minutes">Every 10 Minutes</option>
                    <option value="Every Hour">Every Hour</option>
                    <option value="Daily">Daily at 9 AM</option>
                    <option value="Weekly">Weekly (Every Monday)</option>
                    <option value="Monthly">First Day of Month</option>
                    <option value="Custom Cron">Custom Cron Expression</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={e => setFormData({ ...formData, priority: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="High">High</option>
                    <option value="Normal">Normal</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase opacity-75 mb-1">Media Caption (Optional)</label>
                <input
                  type="text"
                  value={formData.caption}
                  onChange={e => setFormData({ ...formData, caption: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-emerald-500"
                  placeholder="Check out our summer discount catalog!"
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                <button
                  type="button"
                  onClick={handleSendNowDirect}
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl border border-emerald-500/40 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 font-bold flex items-center space-x-1.5 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Now (Immediate)</span>
                </button>

                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-700 hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md disabled:opacity-50"
                  >
                    {submitting ? 'Scheduling...' : 'Save & Schedule Job'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
