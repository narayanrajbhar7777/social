import React, { useEffect, useState, useMemo } from 'react';
import api from '../services/api';
import { EmailScheduler, Contact, Template } from '../types';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-toastify';
import { Mail, Send, Plus, Play, Pause, RotateCcw, Trash2, X, Clock, FileCode2, Paperclip } from 'lucide-react';

export const EmailSchedulerPage: React.FC = () => {
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  const [schedulers, setSchedulers] = useState<EmailScheduler[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    to: '',
    cc: '',
    bcc: '',
    subject: '',
    message: '',
    templateId: '',
    priority: 'Normal' as 'High' | 'Normal' | 'Low',
    scheduleType: 'Quick Send',
    cronExpression: '*/5 * * * *',
    startDate: new Date().toISOString().substring(0, 16),
    endDate: '',
    timeZone: 'UTC'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resSched, resContacts, resTemplates] = await Promise.all([
        api.get('/email-schedulers'),
        api.get('/contacts'),
        api.get('/templates?type=email')
      ]);
      setSchedulers(resSched.data);
      setContacts(resContacts.data);
      setTemplates(resTemplates.data);
    } catch (err) {
      toast.error('Failed to load email schedulers');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTemplate = (templateId: string) => {
    const tpl = templates.find(t => t.id === templateId);
    if (tpl) {
      setFormData(prev => ({
        ...prev,
        templateId,
        subject: tpl.subject || prev.subject,
        message: tpl.message
      }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const recipients = formData.to.split(',').map(s => s.trim()).filter(Boolean);
      if (recipients.length === 0) {
        toast.warn('Please enter at least one recipient email address');
        return;
      }

      await api.post('/email-schedulers', {
        title: formData.title || formData.subject,
        to: recipients,
        cc: formData.cc ? formData.cc.split(',').map(s => s.trim()) : [],
        bcc: formData.bcc ? formData.bcc.split(',').map(s => s.trim()) : [],
        subject: formData.subject,
        message: formData.message,
        templateId: formData.templateId,
        priority: formData.priority,
        scheduleType: formData.scheduleType,
        cronExpression: formData.cronExpression,
        startDate: formData.startDate,
        endDate: formData.endDate,
        timeZone: formData.timeZone
      });

      toast.success('Email Job scheduled successfully');
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to create email job');
    }
  };

  const handleQuickSend = async (id: string) => {
    try {
      toast.info('Triggering immediate email send...');
      await api.post(`/email-schedulers/${id}/quick-send`);
      toast.success('Quick send dispatched');
      fetchData();
    } catch (err) {
      toast.error('Failed to trigger quick send');
    }
  };

  const handleStatusToggle = async (id: string, action: 'pause' | 'resume' | 'retry') => {
    try {
      await api.post(`/email-schedulers/${id}/status`, { action });
      toast.success(`Job ${action}d successfully`);
      fetchData();
    } catch (err) {
      toast.error('Status action failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this scheduled email job?')) return;
    try {
      await api.delete(`/email-schedulers/${id}`);
      toast.success('Email job deleted');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete job');
    }
  };

  const columns = useMemo<ColumnDef<EmailScheduler>[]>(() => [
    {
      accessorKey: 'title',
      header: 'Job Title / Subject',
      cell: info => (
        <div>
          <p className="font-bold text-white">{info.row.original.title || info.row.original.subject}</p>
          <p className="text-[10px] opacity-60 truncate max-w-[200px]">{info.row.original.subject}</p>
        </div>
      )
    },
    {
      accessorKey: 'to',
      header: 'Recipients',
      cell: info => {
        const recipients = info.getValue<string[]>() || [];
        return (
          <span className="text-xs font-mono opacity-80" title={recipients.join(', ')}>
            {recipients.length} Recipient(s)
          </span>
        );
      }
    },
    {
      accessorKey: 'priority',
      header: 'Priority',
      cell: info => (
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
          info.getValue<string>() === 'High' ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-700 text-slate-300'
        }`}>
          {info.getValue<string>() || 'Normal'}
        </span>
      )
    },
    {
      accessorKey: 'scheduleType',
      header: 'Schedule Type',
      cell: info => (
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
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
            val === 'Failed' ? 'bg-rose-500/20 text-rose-300' :
            val === 'Paused' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700 text-slate-300'
          }`}>
            {val}
          </span>
        );
      }
    },
    {
      accessorKey: 'createdAt',
      header: 'Created',
      cell: info => new Date(info.getValue<string>()).toLocaleDateString()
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
                title="Pause Job"
              >
                <Pause className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={() => handleStatusToggle(item.id, 'resume')}
                className="p-1 rounded-lg hover:bg-slate-700/50 text-blue-400"
                title="Resume Job"
              >
                <Play className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              onClick={() => handleStatusToggle(item.id, 'retry')}
              className="p-1 rounded-lg hover:bg-slate-700/50 text-cyan-400"
              title="Retry Failed Emails"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => handleDelete(item.id)}
              className="p-1 rounded-lg hover:bg-slate-700/50 text-rose-400"
              title="Delete Job"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      }
    }
  ], []);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-700/50 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Email Scheduler Engine</h1>
          <p className="text-xs opacity-75 mt-1">Configure automated single or batch emails with custom cron expressions</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${themeClasses.accent} flex items-center space-x-1.5 shadow-md`}
        >
          <Plus className="w-4 h-4" />
          <span>Create Email Scheduler</span>
        </button>
      </div>

      <DataTable
        title="Scheduled Email Jobs"
        columns={columns}
        data={schedulers}
        onAddClick={() => setShowModal(true)}
        addLabel="Email Job"
      />

      {/* Create Email Job Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className={`w-11/12 lg:w-4/5 rounded-2xl p-6 border ${themeClasses.card} shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto`}>
            <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
              <div className="flex items-center space-x-2">
                <Mail className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-lg">Create New Email Scheduler</h3>
              </div>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-slate-800">
                <X className="w-5 h-5 opacity-70" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Job Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                    placeholder="Weekly Newsletter"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Auto-Fill from Template</label>
                  <select
                    value={formData.templateId}
                    onChange={e => handleSelectTemplate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">Select Template (Optional)</option>
                    {templates.map(t => (
                      <option key={t.id} value={t.id}>{t.templateName}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Schedule Type</label>
                  <select
                    value={formData.scheduleType}
                    onChange={e => setFormData({ ...formData, scheduleType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Quick Send">Quick Send (Immediate)</option>
                    <option value="Specific Date & Time">Specific Date & Time</option>
                    <option value="Every 5 Minutes">Every 5 Minutes</option>
                    <option value="Every 10 Minutes">Every 10 Minutes</option>
                    <option value="Every 30 Minutes">Every 30 Minutes</option>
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
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="High">High</option>
                    <option value="Normal">Normal</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">To (Recipients)</label>
                  <input
                    type="text"
                    value={formData.to}
                    onChange={e => setFormData({ ...formData, to: e.target.value })}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500 font-mono"
                    placeholder="sarah@example.com, david@example.com"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Cc</label>
                  <input
                    type="text"
                    value={formData.cc}
                    onChange={e => setFormData({ ...formData, cc: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500 font-mono"
                    placeholder="manager@example.com"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Bcc</label>
                  <input
                    type="text"
                    value={formData.bcc}
                    onChange={e => setFormData({ ...formData, bcc: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500 font-mono"
                    placeholder="archive@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase opacity-75 mb-1">Subject</label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={e => setFormData({ ...formData, subject: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                  placeholder="Weekly Executive Summary & Key Insights"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase opacity-75 mb-1">HTML Message Content</label>
                <textarea
                  rows={4}
                  value={formData.message}
                  onChange={e => setFormData({ ...formData, message: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500 font-mono"
                  placeholder="<h2>Hello {Name},</h2><p>Your performance update is ready.</p>"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Schedule Type</label>
                  <select
                    value={formData.scheduleType}
                    onChange={e => setFormData({ ...formData, scheduleType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Quick Send">Quick Send (Immediate)</option>
                    <option value="Specific Date & Time">Specific Date & Time</option>
                    <option value="Every 5 Minutes">Every 5 Minutes</option>
                    <option value="Every 10 Minutes">Every 10 Minutes</option>
                    <option value="Every 30 Minutes">Every 30 Minutes</option>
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
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="High">High</option>
                    <option value="Normal">Normal</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              {formData.scheduleType === 'Custom Cron' && (
                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Cron Expression</label>
                  <input
                    type="text"
                    value={formData.cronExpression}
                    onChange={e => setFormData({ ...formData, cronExpression: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500 font-mono"
                    placeholder="*/5 * * * *"
                  />
                  <span className="text-[10px] opacity-60">Format: minute hour day month day-of-week</span>
                </div>
              )}

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-700/50">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 rounded-xl font-semibold ${themeClasses.accent}`}
                >
                  Schedule Email Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
