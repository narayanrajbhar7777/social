"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
const StorageAdapter_1 = require("../services/StorageAdapter");
class DashboardController {
    static async getStats(_req, res) {
        try {
            const contacts = await StorageAdapter_1.StorageAdapter.getCollection('contacts');
            const emailTemplates = await StorageAdapter_1.StorageAdapter.getCollection('emailTemplates');
            const whatsappTemplates = await StorageAdapter_1.StorageAdapter.getCollection('whatsappTemplates');
            const emailSchedulers = await StorageAdapter_1.StorageAdapter.getCollection('emailSchedulers');
            const whatsappSchedulers = await StorageAdapter_1.StorageAdapter.getCollection('whatsappSchedulers');
            const emailLogs = await StorageAdapter_1.StorageAdapter.getCollection('emailLogs');
            const whatsappLogs = await StorageAdapter_1.StorageAdapter.getCollection('whatsappLogs');
            const smsLogs = await StorageAdapter_1.StorageAdapter.getCollection('smsLogs');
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
        }
        catch (error) {
            console.error('Dashboard Stats Error:', error);
            return res.status(500).json({ error: error.message });
        }
    }
}
exports.DashboardController = DashboardController;
