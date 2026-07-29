import React, { useEffect, useState, useMemo } from 'react';
import api from '../services/api';
import { ExecutionLog } from '../types';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-toastify';
import { History, Mail, Smartphone, MessageSquare, CheckCircle2, XCircle, Trash2, AlertCircle } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';

export const LogsPage: React.FC = () => {
  const { type: paramType } = useParams<{ type?: string }>();
  const navigate = useNavigate();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  const [activeTab, setActiveTab] = useState<'email' | 'sms' | 'whatsapp'>(
    (paramType as any) || 'email'
  );

  const [logs, setLogs] = useState<ExecutionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedErrorLog, setSelectedErrorLog] = useState<ExecutionLog | null>(null);

  useEffect(() => {
    if (paramType && ['email', 'sms', 'whatsapp'].includes(paramType)) {
      setActiveTab(paramType as any);
    }
  }, [paramType]);

  useEffect(() => {
    fetchLogs();
  }, [activeTab]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/logs/${activeTab}`);
      setLogs(res.data);
    } catch (err) {
      toast.error('Failed to fetch logs');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLog = async (id: string) => {
    try {
      await api.delete(`/logs/${id}?type=${activeTab}`);
      toast.success('Log entry deleted');
      fetchLogs();
    } catch (err) {
      toast.error('Failed to delete log entry');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm(`Clear all ${activeTab.toUpperCase()} log entries?`)) return;
    try {
      await api.delete(`/logs?type=${activeTab}`);
      toast.success(`Cleared all ${activeTab} logs`);
      fetchLogs();
    } catch (err) {
      toast.error('Failed to clear logs');
    }
  };

  const columns = useMemo<ColumnDef<ExecutionLog>[]>(() => [
    {
      accessorKey: 'date',
      header: 'Date & Time',
      cell: info => new Date(info.getValue<string>()).toLocaleString()
    },
    {
      accessorKey: 'recipient',
      header: 'Recipient',
      cell: info => <span className="font-semibold text-white">{info.getValue<string>()}</span>
    },
    {
      accessorKey: 'schedulerName',
      header: 'Scheduler Name',
      cell: info => <span className="font-medium text-indigo-300">{info.getValue<string>() || 'Quick Dispatch'}</span>
    },
    {
      accessorKey: 'subject',
      header: 'Subject / Summary',
      cell: info => <span className="opacity-80 font-medium">{info.getValue<string>() || info.row.original.message}</span>
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: info => {
        const status = info.getValue<string>();
        return status === 'Success' ? (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" />
            <span>Success</span>
          </span>
        ) : (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
            <XCircle className="w-3 h-3" />
            <span>Failed</span>
          </span>
        );
      }
    },
    {
      accessorKey: 'retryCount',
      header: 'Retries',
      cell: info => <span className="font-mono">{info.getValue<number>()}</span>
    },
    {
      accessorKey: 'executionTime',
      header: 'Exec Time',
      cell: info => <span className="opacity-70 text-xs font-mono">{info.getValue<string>()}</span>
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          {row.original.errorMessage && (
            <button
              onClick={() => setSelectedErrorLog(row.original)}
              className="p-1 rounded-lg hover:bg-slate-700/50 text-rose-400"
              title="View Error Details"
            >
              <AlertCircle className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => handleDeleteLog(row.original.id)}
            className="p-1 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-rose-400"
            title="Delete Log"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ], [activeTab]);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-700/50 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Execution Audit Logs</h1>
          <p className="text-xs opacity-75 mt-1">Detailed history and error diagnostics across Email, SMS & WhatsApp engines</p>
        </div>

        <button
          onClick={handleClearAll}
          className="px-4 py-2 rounded-xl text-xs font-bold border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 flex items-center space-x-1.5 shadow-sm"
        >
          <Trash2 className="w-4 h-4" />
          <span>Clear All {activeTab.toUpperCase()} Logs</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-3 border-b border-slate-700/60 pb-2">
        <button
          onClick={() => {
            setActiveTab('email');
            navigate('/logs/email');
          }}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'email'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Mail className="w-4 h-4 text-indigo-400" />
          <span>Email Logs</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('sms');
            navigate('/logs/sms');
          }}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'sms'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Smartphone className="w-4 h-4 text-purple-400" />
          <span>SMS Logs</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('whatsapp');
            navigate('/logs/whatsapp');
          }}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'whatsapp'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-emerald-400" />
          <span>WhatsApp Logs</span>
        </button>
      </div>

      {/* Main Logs Table */}
      <DataTable
        title={`${activeTab.toUpperCase()} Dispatch Log History`}
        columns={columns}
        data={logs}
      />

      {/* Error Stack Modal */}
      {selectedErrorLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className={`w-11/12 lg:w-2/3 rounded-2xl p-6 border ${themeClasses.card} shadow-2xl space-y-4`}>
            <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
              <h3 className="font-bold text-base text-rose-400 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4" />
                <span>Error Diagnostics</span>
              </h3>
              <button onClick={() => setSelectedErrorLog(null)} className="p-1 rounded-lg hover:bg-slate-800">
                Close
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p><strong>Recipient:</strong> {selectedErrorLog.recipient}</p>
              <p><strong>Scheduler:</strong> {selectedErrorLog.schedulerName}</p>
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 font-mono text-[11px]">
                {selectedErrorLog.errorMessage}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setSelectedErrorLog(null)}
                className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-semibold hover:bg-slate-800"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
