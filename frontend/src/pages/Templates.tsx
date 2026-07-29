import React, { useEffect, useState, useMemo } from 'react';
import api from '../services/api';
import { Template } from '../types';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-toastify';
import { FileCode2, Mail, Smartphone, MessageSquare, Plus, Copy, Eye, Edit2, Trash2, X } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';

export const Templates: React.FC = () => {
  const { type: paramType } = useParams<{ type?: string }>();
  const navigate = useNavigate();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  const [activeTab, setActiveTab] = useState<'email' | 'sms' | 'whatsapp'>(
    (paramType as any) || 'email'
  );

  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  const [formData, setFormData] = useState({
    templateName: '',
    subject: '',
    message: '',
    variables: '{Name}, {Email}',
    status: 'Active' as 'Active' | 'Inactive'
  });

  useEffect(() => {
    if (paramType && ['email', 'sms', 'whatsapp'].includes(paramType)) {
      setActiveTab(paramType as any);
    }
  }, [paramType]);

  useEffect(() => {
    fetchTemplates();
  }, [activeTab]);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/templates?type=${activeTab}`);
      setTemplates(res.data);
    } catch (err) {
      toast.error('Failed to fetch templates');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingTemplate(null);
    setFormData({
      templateName: '',
      subject: activeTab === 'email' ? 'Important Notification for {Name}' : '',
      message: 'Hello {Name},\n\nThank you for reaching out!',
      variables: 'Name, Email',
      status: 'Active'
    });
    setShowModal(true);
  };

  const handleOpenEdit = (template: Template) => {
    setEditingTemplate(template);
    setFormData({
      templateName: template.templateName,
      subject: template.subject || '',
      message: template.message,
      variables: template.variables ? template.variables.join(', ') : '',
      status: template.status
    });
    setShowModal(true);
  };

  const handleDuplicate = async (id: string) => {
    try {
      await api.post(`/templates/${id}/duplicate?type=${activeTab}`);
      toast.success('Template duplicated successfully');
      fetchTemplates();
    } catch (err) {
      toast.error('Failed to duplicate template');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this template?')) return;
    try {
      await api.delete(`/templates/${id}?type=${activeTab}`);
      toast.success('Template deleted');
      fetchTemplates();
    } catch (err) {
      toast.error('Failed to delete template');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        type: activeTab,
        templateName: formData.templateName,
        subject: formData.subject,
        message: formData.message,
        variables: formData.variables.split(',').map(v => v.trim()).filter(Boolean),
        status: formData.status
      };

      if (editingTemplate) {
        await api.put(`/templates/${editingTemplate.id}`, payload);
        toast.success('Template updated successfully');
      } else {
        await api.post('/templates', payload);
        toast.success('Template created successfully');
      }
      setShowModal(false);
      fetchTemplates();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Operation failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-700/50 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Message Templates</h1>
          <p className="text-xs opacity-75 mt-1">Design reusable templates for Email, SMS, and WhatsApp with variable interpolation</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${themeClasses.accent} flex items-center space-x-1.5 shadow-md`}
        >
          <Plus className="w-4 h-4" />
          <span>Create Template</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-3 border-b border-slate-700/60 pb-2">
        <button
          onClick={() => {
            setActiveTab('email');
            navigate('/templates/email');
          }}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'email'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Mail className="w-4 h-4 text-indigo-400" />
          <span>Email Templates</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('sms');
            navigate('/templates/sms');
          }}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'sms'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Smartphone className="w-4 h-4 text-purple-400" />
          <span>SMS Templates</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('whatsapp');
            navigate('/templates/whatsapp');
          }}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'whatsapp'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-emerald-400" />
          <span>WhatsApp Templates</span>
        </button>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className={`p-5 rounded-2xl border ${themeClasses.card} flex flex-col justify-between space-y-4 hover:border-indigo-500/50 transition-all group`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">{tpl.templateName}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  tpl.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'
                }`}>
                  {tpl.status}
                </span>
              </div>

              {tpl.subject && (
                <p className="text-xs font-semibold text-indigo-400 truncate">
                  Subject: {tpl.subject}
                </p>
              )}

              <div
                className="text-xs opacity-75 line-clamp-3 bg-slate-900/50 p-3 rounded-xl border border-slate-800 font-mono"
                dangerouslySetInnerHTML={{ __html: tpl.message }}
              />

              {tpl.variables && tpl.variables.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  <span className="text-[10px] opacity-60 font-semibold mr-1">Vars:</span>
                  {tpl.variables.map((v, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-mono">
                      {`{${v}}`}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-700/40 text-xs">
              <span className="text-[10px] opacity-50">
                Created {new Date(tpl.createdAt).toLocaleDateString()}
              </span>

              <div className="flex items-center space-x-1">
                <button
                  onClick={() => {
                    setPreviewTemplate(tpl);
                    setShowPreviewModal(true);
                  }}
                  className="p-1.5 rounded-lg hover:bg-slate-700/60 text-cyan-400"
                  title="Preview Template"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDuplicate(tpl.id)}
                  className="p-1.5 rounded-lg hover:bg-slate-700/60 text-amber-400"
                  title="Duplicate Template"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleOpenEdit(tpl)}
                  className="p-1.5 rounded-lg hover:bg-slate-700/60 text-indigo-400"
                  title="Edit Template"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(tpl.id)}
                  className="p-1.5 rounded-lg hover:bg-slate-700/60 text-rose-400"
                  title="Delete Template"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Template Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className={`w-11/12 lg:w-4/5 rounded-2xl p-6 border ${themeClasses.card} shadow-2xl space-y-4`}>
            <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
              <h3 className="font-bold text-lg">
                {editingTemplate ? 'Edit Template' : `Create ${activeTab.toUpperCase()} Template`}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-slate-800">
                <X className="w-5 h-5 opacity-70" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase opacity-75 mb-1">Template Name</label>
                <input
                  type="text"
                  value={formData.templateName}
                  onChange={e => setFormData({ ...formData, templateName: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                  placeholder="Onboarding Welcome Email"
                />
              </div>

              {activeTab === 'email' && (
                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Subject</label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                    placeholder="Welcome to GlobalTech, {Name}!"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold uppercase opacity-75 mb-1">Message Body (Supports HTML & Variables)</label>
                <textarea
                  rows={5}
                  value={formData.message}
                  onChange={e => setFormData({ ...formData, message: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500 font-mono"
                  placeholder="Hello {Name}, thank you for registering with {Email}..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Variables (Comma Separated)</label>
                  <input
                    type="text"
                    value={formData.variables}
                    onChange={e => setFormData({ ...formData, variables: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                    placeholder="Name, Email, OrderID"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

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
                  Save Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreviewModal && previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className={`w-11/12 lg:w-3/4 rounded-2xl p-6 border ${themeClasses.card} shadow-2xl space-y-4`}>
            <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
              <h3 className="font-bold text-base flex items-center space-x-2">
                <Eye className="w-4 h-4 text-cyan-400" />
                <span>Template Live Preview: {previewTemplate.templateName}</span>
              </h3>
              <button onClick={() => setShowPreviewModal(false)} className="p-1 rounded-lg hover:bg-slate-800">
                <X className="w-5 h-5 opacity-70" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
              {previewTemplate.subject && (
                <div className="border-b border-slate-800 pb-2">
                  <span className="font-bold text-indigo-400">Subject: </span>
                  <span>{previewTemplate.subject}</span>
                </div>
              )}

              <div className="space-y-1">
                <span className="font-bold text-slate-400">Message Content:</span>
                <div
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800 leading-relaxed font-sans text-slate-200"
                  dangerouslySetInnerHTML={{ __html: previewTemplate.message }}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowPreviewModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-semibold hover:bg-slate-800"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
