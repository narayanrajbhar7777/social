import React, { useEffect, useState, useMemo } from 'react';
import api from '../services/api';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-toastify';
import { Smartphone, Send, Plus, Trash2, X } from 'lucide-react';

export const SmsSchedulerPage: React.FC = () => {
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  const [schedulers, setSchedulers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    recipient: '',
    message: '',
    scheduleType: 'Quick Send'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('/logs/sms'); // Or SMS scheduler endpoint if available
      setSchedulers(res.data);
    } catch (err) {
      toast.error('Failed to load SMS jobs');
    } finally {
      setLoading(false);
    }
  };

  const columns = useMemo<ColumnDef<any>[]>(() => [
    {
      accessorKey: 'recipient',
      header: 'Recipient Phone',
      cell: info => <span className="font-mono font-semibold text-purple-400">{info.getValue<string>()}</span>
    },
    {
      accessorKey: 'message',
      header: 'SMS Content',
      cell: info => <span className="opacity-80 font-medium">{info.getValue<string>()}</span>
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: info => (
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
          info.getValue<string>() === 'Success' || info.getValue<string>() === 'Completed' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
        }`}>
          {info.getValue<string>()}
        </span>
      )
    },
    {
      accessorKey: 'date',
      header: 'Execution Time',
      cell: info => new Date(info.getValue<string>() || Date.now()).toLocaleString()
    }
  ], []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-700/50 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">SMS Scheduler Engine</h1>
          <p className="text-xs opacity-75 mt-1">Configure automated SMS broadcasts via Twilio / HTTP SMS Gateways</p>
        </div>
      </div>

      <DataTable
        title="SMS Dispatch Queue"
        columns={columns}
        data={schedulers}
      />
    </div>
  );
};
