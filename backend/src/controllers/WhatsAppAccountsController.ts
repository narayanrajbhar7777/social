import { Request, Response } from 'express';
import { WhatsAppMultiSessionManager } from '../services/WhatsAppMultiSessionManager';
import { StorageAdapter } from '../services/StorageAdapter';
import { WhatsAppAccount, WhatsAppContact, WhatsAppGroup, WhatsAppGroupMember, ExecutionLog } from '../types';

export class WhatsAppAccountsController {
  public static async getAccounts(_req: Request, res: Response) {
    try {
      const accounts = await WhatsAppMultiSessionManager.getAccounts();
      return res.json(accounts);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async createAccount(req: Request, res: Response) {
    try {
      const { accountName, description } = req.body;
      if (!accountName) {
        return res.status(400).json({ error: 'Account Name is required' });
      }
      const newAccount = await WhatsAppMultiSessionManager.createAccount({ accountName, description });
      return res.status(201).json(newAccount);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async updateAccount(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updated = await StorageAdapter.updateItem<WhatsAppAccount>('whatsappAccounts', id, req.body);
      if (!updated) return res.status(404).json({ error: 'Account not found' });
      return res.json(updated);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async deleteAccount(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await WhatsAppMultiSessionManager.deleteAccount(id);
      return res.json({ success: true, message: 'Account and session deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async connectSession(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const result = await WhatsAppMultiSessionManager.initializeSession(sessionId, false);
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async disconnectSession(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const result = await WhatsAppMultiSessionManager.logoutSession(sessionId);
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async reconnectSession(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const result = await WhatsAppMultiSessionManager.initializeSession(sessionId, true);
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async getStatusBySession(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const account = await WhatsAppMultiSessionManager.getAccountBySessionId(sessionId);
      if (!account) return res.status(404).json({ error: 'Session account not found' });
      return res.json(account);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async getProfileBySession(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const account = await WhatsAppMultiSessionManager.getAccountBySessionId(sessionId);
      if (!account) return res.status(404).json({ error: 'Session not found' });
      return res.json({
        sessionId: account.sessionId,
        accountName: account.accountName,
        displayName: account.displayName,
        connectedPhoneNumber: account.connectedPhoneNumber,
        profilePicUrl: account.profilePicUrl,
        lastConnected: account.lastConnected
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async getContactsBySession(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const contacts = await StorageAdapter.getCollection<WhatsAppContact>('whatsappContacts');
      const sessionContacts = contacts.filter(c => c.sessionId === sessionId || sessionId === 'all');
      return res.json(sessionContacts);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async getGroupsBySession(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const groups = await StorageAdapter.getCollection<WhatsAppGroup>('whatsappGroups');
      const sessionGroups = groups.filter(g => g.sessionId === sessionId || sessionId === 'all');
      return res.json(sessionGroups);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async getGroupMembers(req: Request, res: Response) {
    try {
      const { groupId } = req.params;
      const members = await StorageAdapter.getCollection<WhatsAppGroupMember>('whatsappGroupMembers');
      const groupMembers = members.filter(m => m.groupId === groupId);
      return res.json(groupMembers);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async syncSessionData(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      await WhatsAppMultiSessionManager.syncAccountData(sessionId);
      return res.json({ success: true, message: 'Contacts & Groups synchronized successfully' });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async getDashboardStats(_req: Request, res: Response) {
    try {
      const accounts = await WhatsAppMultiSessionManager.getAccounts();
      const contacts = await StorageAdapter.getCollection<WhatsAppContact>('whatsappContacts');
      const groups = await StorageAdapter.getCollection<WhatsAppGroup>('whatsappGroups');
      const logs = await StorageAdapter.getCollection<ExecutionLog>('whatsappLogs');
      const schedulers = await StorageAdapter.getCollection<any>('whatsappSchedulers');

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
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }
}
