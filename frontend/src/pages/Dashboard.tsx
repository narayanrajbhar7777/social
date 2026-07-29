import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';
import {
  Users,
  FileCode2,
  MessageSquare,
  Mail,
  Send,
  AlertTriangle,
  Clock,
  History,
  CheckCircle2,
  XCircle,
  ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  const navigate = useNavigate();

  const [stats, setStats] = useState<any>({
    totalContacts: 0,
    emailTemplates: 0,
    whatsappTemplates: 0,
    emailSchedulers: 0,
    whatsappSchedulers: 0,
    emailsSentToday: 0,
    whatsappSentToday: 0,
    failedMessages: 0,
    recentJobs: [],
    recentLogs: [],
    upcomingMessages: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      setStats(res.data);
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Total Contacts', value: stats.totalContacts, icon: Users, color: 'from-blue-600 to-indigo-600', link: '/contacts' },
    { label: 'Email Templates', value: stats.emailTemplates, icon: FileCode2, color: 'from-purple-600 to-pink-600', link: '/templates/email' },
    { label: 'WhatsApp Templates', value: stats.whatsappTemplates, icon: MessageSquare, color: 'from-emerald-600 to-teal-600', link: '/templates/whatsapp' },
    { label: 'Email Schedulers', value: stats.emailSchedulers, icon: Mail, color: 'from-amber-500 to-orange-600', link: '/email-scheduler' },
    { label: 'WhatsApp Schedulers', value: stats.whatsappSchedulers, icon: Send, color: 'from-emerald-500 to-green-600', link: '/whatsapp-scheduler' },
    { label: 'Emails Sent Today', value: stats.emailsSentToday, icon: CheckCircle2, color: 'from-indigo-600 to-cyan-600', link: '/logs/email' },
    { label: 'WhatsApp Sent Today', value: stats.whatsappSentToday, icon: CheckCircle2, color: 'from-teal-600 to-emerald-600', link: '/logs/whatsapp' },
    { label: 'Failed Messages', value: stats.failedMessages, icon: AlertTriangle, color: 'from-rose-600 to-red-600', link: '/logs/email' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-700/50 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">System Dashboard</h1>
          <p className="text-xs opacity-75 mt-1">Real-time stats and execution monitoring across Email, SMS & WhatsApp</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/email-scheduler')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${themeClasses.accent} shadow-md flex items-center space-x-1.5`}
          >
            <Mail className="w-4 h-4" />
            <span>Create Email Job</span>
          </button>
          <button
            onClick={() => navigate('/whatsapp-scheduler')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md flex items-center space-x-1.5"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Create WhatsApp Job</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid - Full Width Spanning */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 w-full">
        {statCards.map((card, idx) => {
          const IconComponent = card.icon;
          return (
            <div
              key={idx}
              onClick={() => navigate(card.link)}
              className={`p-5 rounded-2xl border ${themeClasses.card} hover:scale-[1.02] transition-all cursor-pointer group relative overflow-hidden`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider opacity-70">{card.label}</p>
                  <p className="text-3xl font-extrabold mt-2">{loading ? '...' : card.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${card.color} flex items-center justify-center text-white shadow-lg group-hover:rotate-6 transition-transform`}>
                  <IconComponent className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-[10px] font-semibold text-indigo-400 opacity-80 group-hover:opacity-100">
                <span>View Details</span>
                <ArrowRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Scheduled Jobs */}
        <div className={`lg:col-span-2 rounded-2xl border ${themeClasses.card} p-5 space-y-4`}>
          <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-indigo-400" />
              <h2 className="font-bold text-base">Recent Scheduled Jobs</h2>
            </div>
            <button
              onClick={() => navigate('/email-scheduler')}
              className="text-xs text-indigo-400 hover:underline font-semibold"
            >
              View All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="uppercase tracking-wider opacity-70 border-b border-slate-700/60 font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Title / Subject</th>
                  <th className="py-2.5 px-3">Schedule</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {stats.recentJobs.length > 0 ? (
                  stats.recentJobs.map((job: any) => (
                    <tr key={job.id} className="hover:bg-slate-800/40">
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          job.type === 'Email' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-emerald-500/20 text-emerald-300'
                        }`}>
                          {job.type}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold truncate max-w-[200px]">
                        {job.title || job.subject || job.message}
                      </td>
                      <td className="py-3 px-3 opacity-80">{job.scheduleType}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          job.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-300' :
                          job.status === 'Running' ? 'bg-blue-500/20 text-blue-300' :
                          job.status === 'Failed' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                        }`}>
                          {job.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-6 text-center opacity-60">No recent scheduled jobs.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Scheduled Messages */}
        <div className={`rounded-2xl border ${themeClasses.card} p-5 space-y-4`}>
          <div className="flex items-center space-x-2 border-b border-slate-700/50 pb-3">
            <Send className="w-5 h-5 text-amber-400" />
            <h2 className="font-bold text-base">Upcoming Queue</h2>
          </div>

          <div className="space-y-3">
            {stats.upcomingMessages.length > 0 ? (
              stats.upcomingMessages.map((msg: any) => (
                <div key={msg.id} className="p-3 rounded-xl bg-slate-900/50 border border-slate-700/60 space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="truncate max-w-[150px]">{msg.subject || msg.title}</span>
                    <span className="text-[10px] text-amber-400 font-bold">{msg.scheduleType}</span>
                  </div>
                  <p className="text-[11px] opacity-70 truncate">{msg.to ? msg.to.join(', ') : 'Recipients'}</p>
                </div>
              ))
            ) : (
              <p className="text-xs opacity-60 text-center py-8">No pending messages in queue.</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Execution Logs */}
      <div className={`rounded-2xl border ${themeClasses.card} p-5 space-y-4`}>
        <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
          <div className="flex items-center space-x-2">
            <History className="w-5 h-5 text-cyan-400" />
            <h2 className="font-bold text-base">Recent Logs & Dispatch Activity</h2>
          </div>
          <button
            onClick={() => navigate('/logs/email')}
            className="text-xs text-indigo-400 hover:underline font-semibold"
          >
            View All Logs
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="uppercase tracking-wider opacity-70 border-b border-slate-700/60 font-semibold">
              <tr>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Recipient</th>
                <th className="py-2.5 px-3">Subject / Message</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {stats.recentLogs.length > 0 ? (
                stats.recentLogs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-slate-800/40">
                    <td className="py-3 px-3 opacity-80">{new Date(log.date).toLocaleString()}</td>
                    <td className="py-3 px-3 font-semibold">{log.type}</td>
                    <td className="py-3 px-3">{log.recipient}</td>
                    <td className="py-3 px-3 truncate max-w-[250px]">{log.subject || log.message}</td>
                    <td className="py-3 px-3">
                      {log.status === 'Success' ? (
                        <span className="inline-flex items-center space-x-1 text-emerald-400 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Success</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-rose-400 font-bold">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Failed</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 opacity-70">{log.executionTime}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-6 text-center opacity-60">No recent log entries.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
