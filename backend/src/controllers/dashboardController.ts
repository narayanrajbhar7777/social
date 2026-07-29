import { Request, Response } from 'express';
import { StorageAdapter } from '../services/StorageAdapter';
import { Contact, EmailTemplate, WhatsAppTemplate, EmailScheduler, WhatsAppScheduler, ExecutionLog } from '../types';

export class DashboardController {
  public static async getStats(_req: Request, res: Response) {
    try {
      const contacts = await StorageAdapter.getCollection<Contact>('contacts');
      const emailTemplates = await StorageAdapter.getCollection<EmailTemplate>('emailTemplates');
      const whatsappTemplates = await StorageAdapter.getCollection<WhatsAppTemplate>('whatsappTemplates');
      const emailSchedulers = await StorageAdapter.getCollection<EmailScheduler>('emailSchedulers');
      const whatsappSchedulers = await StorageAdapter.getCollection<WhatsAppScheduler>('whatsappSchedulers');
      const emailLogs = await StorageAdapter.getCollection<ExecutionLog>('emailLogs');
      const whatsappLogs = await StorageAdapter.getCollection<ExecutionLog>('whatsappLogs');
      const smsLogs = await StorageAdapter.getCollection<ExecutionLog>('smsLogs');

      const today = new Date().toISOString().substring(0, 10);

      const emailsSentToday = emailLogs.filter(l => l.status === 'Success' && l.date.startsWith(today)).length;
      const whatsappSentToday = whatsappLogs.filter(l => l.status === 'Success' && l.date.startsWith(today)).length;

      const failedEmailCount = emailLogs.filter(l => l.status === 'Failed').length;
      const failedWhatsAppCount = whatsappLogs.filter(l => l.status === 'Failed').length;
      const failedSmsCount = smsLogs.filter(l => l.status === 'Failed').length;
      const failedMessages = failedEmailCount + failedWhatsAppCount + failedSmsCount;

      // Recent jobs
      const recentJobs = [
        ...emailSchedulers.map(s => ({ ...s, type: 'Email' })),
        ...whatsappSchedulers.map(s => ({ ...s, type: 'WhatsApp' }))
      ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

      // Recent logs
      const recentLogs = [
        ...emailLogs.map(l => ({ ...l, type: 'Email' })),
        ...whatsappLogs.map(l => ({ ...l, type: 'WhatsApp' })),
        ...smsLogs.map(l => ({ ...l, type: 'SMS' }))
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 7);

      // Upcoming messages
      const upcomingMessages = emailSchedulers
        .filter(s => s.status === 'Pending' || s.status === 'Running')
        .slice(0, 5);

      return res.json({
        totalContacts: contacts.length,
        emailTemplates: emailTemplates.length,
        whatsappTemplates: whatsappTemplates.length,
        emailSchedulers: emailSchedulers.length,
        whatsappSchedulers: whatsappSchedulers.length,
        emailsSentToday,
        whatsappSentToday,
        failedMessages,
        recentJobs,
        recentLogs,
        upcomingMessages
      });
    } catch (error: any) {
      console.error('Dashboard Stats Error:', error);
      return res.status(500).json({ error: error.message });
    }
  }
}
