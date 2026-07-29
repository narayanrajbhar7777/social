"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppAccountsController = void 0;
const WhatsAppMultiSessionManager_1 = require("../services/WhatsAppMultiSessionManager");
const StorageAdapter_1 = require("../services/StorageAdapter");
class WhatsAppAccountsController {
    static async getAccounts(_req, res) {
        try {
            const accounts = await WhatsAppMultiSessionManager_1.WhatsAppMultiSessionManager.getAccounts();
            return res.json(accounts);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async createAccount(req, res) {
        try {
            const { accountName, description } = req.body;
            if (!accountName) {
                return res.status(400).json({ error: 'Account Name is required' });
            }
            const newAccount = await WhatsAppMultiSessionManager_1.WhatsAppMultiSessionManager.createAccount({ accountName, description });
            return res.status(201).json(newAccount);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async updateAccount(req, res) {
        try {
            const { id } = req.params;
            const updated = await StorageAdapter_1.StorageAdapter.updateItem('whatsappAccounts', id, req.body);
            if (!updated)
                return res.status(404).json({ error: 'Account not found' });
            return res.json(updated);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async deleteAccount(req, res) {
        try {
            const { id } = req.params;
            await WhatsAppMultiSessionManager_1.WhatsAppMultiSessionManager.deleteAccount(id);
            return res.json({ success: true, message: 'Account and session deleted successfully' });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async connectSession(req, res) {
        try {
            const { sessionId } = req.params;
            const result = await WhatsAppMultiSessionManager_1.WhatsAppMultiSessionManager.initializeSession(sessionId, false);
            return res.json(result);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async disconnectSession(req, res) {
        try {
            const { sessionId } = req.params;
            const result = await WhatsAppMultiSessionManager_1.WhatsAppMultiSessionManager.logoutSession(sessionId);
            return res.json(result);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async reconnectSession(req, res) {
        try {
            const { sessionId } = req.params;
            const result = await WhatsAppMultiSessionManager_1.WhatsAppMultiSessionManager.initializeSession(sessionId, true);
            return res.json(result);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async getStatusBySession(req, res) {
        try {
            const { sessionId } = req.params;
            const account = await WhatsAppMultiSessionManager_1.WhatsAppMultiSessionManager.getAccountBySessionId(sessionId);
            if (!account)
                return res.status(404).json({ error: 'Session account not found' });
            return res.json(account);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async getProfileBySession(req, res) {
        try {
            const { sessionId } = req.params;
            const account = await WhatsAppMultiSessionManager_1.WhatsAppMultiSessionManager.getAccountBySessionId(sessionId);
            if (!account)
                return res.status(404).json({ error: 'Session not found' });
            return res.json({
                sessionId: account.sessionId,
                accountName: account.accountName,
                displayName: account.displayName,
                connectedPhoneNumber: account.connectedPhoneNumber,
                profilePicUrl: account.profilePicUrl,
                lastConnected: account.lastConnected
            });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async getContactsBySession(req, res) {
        try {
            const { sessionId } = req.params;
            const contacts = await StorageAdapter_1.StorageAdapter.getCollection('whatsappContacts');
            const sessionContacts = contacts.filter(c => c.sessionId === sessionId || sessionId === 'all');
            return res.json(sessionContacts);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async getGroupsBySession(req, res) {
        try {
            const { sessionId } = req.params;
            const groups = await StorageAdapter_1.StorageAdapter.getCollection('whatsappGroups');
            const sessionGroups = groups.filter(g => g.sessionId === sessionId || sessionId === 'all');
            return res.json(sessionGroups);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async getGroupMembers(req, res) {
        try {
            const { groupId } = req.params;
            const members = await StorageAdapter_1.StorageAdapter.getCollection('whatsappGroupMembers');
            const groupMembers = members.filter(m => m.groupId === groupId);
            return res.json(groupMembers);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async syncSessionData(req, res) {
        try {
            const { sessionId } = req.params;
            await WhatsAppMultiSessionManager_1.WhatsAppMultiSessionManager.syncAccountData(sessionId);
            return res.json({ success: true, message: 'Contacts & Groups synchronized successfully' });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async getDashboardStats(_req, res) {
        try {
            const accounts = await WhatsAppMultiSessionManager_1.WhatsAppMultiSessionManager.getAccounts();
            const contacts = await StorageAdapter_1.StorageAdapter.getCollection('whatsappContacts');
            const groups = await StorageAdapter_1.StorageAdapter.getCollection('whatsappGroups');
            const logs = await StorageAdapter_1.StorageAdapter.getCollection('whatsappLogs');
            const schedulers = await StorageAdapter_1.StorageAdapter.getCollection('whatsappSchedulers');
            const connectedAccounts = accounts.filter(a => a.status === 'CONNECTED' || a.status === 'Ready').length;
            const disconnectedAccounts = accounts.length - connectedAccounts;
            const messagesSentToday = logs.filter(l => l.status === 'Success').length;
            const failedMessages = logs.filter(l => l.status === 'Failed').length;
            const scheduledMessages = schedulers.length;
            return res.json({
                totalAccounts: accounts.length,
                connectedAccounts,
                disconnectedAccounts,
                totalContacts: contacts.length,
                totalGroups: groups.length,
                messagesSentToday,
                failedMessages,
                scheduledMessages,
                pendingMessages: schedulers.filter(s => s.status === 'Pending').length,
                recentLogs: logs.slice(0, 10)
            });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
}
exports.WhatsAppAccountsController = WhatsAppAccountsController;
