import { Request, Response } from 'express';
import { StorageAdapter } from '../services/StorageAdapter';
import { ExecutionLog } from '../types';

export class LogController {
  public static async getLogs(req: Request, res: Response) {
    try {
      const type = (req.params.type || req.query.type || 'email').toString().toLowerCase();
      let collectionName = 'emailLogs';
      if (type === 'sms') collectionName = 'smsLogs';
      if (type === 'whatsapp') collectionName = 'whatsappLogs';

      const logs = await StorageAdapter.getCollection<ExecutionLog>(collectionName);
      return res.json(logs);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async deleteLog(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const type = (req.query.type || 'email').toString().toLowerCase();

      let collectionName = 'emailLogs';
      if (type === 'sms') collectionName = 'smsLogs';
      if (type === 'whatsapp') collectionName = 'whatsappLogs';

      const success = await StorageAdapter.deleteItem(collectionName, id);
      if (!success) return res.status(404).json({ error: 'Log entry not found' });
      return res.json({ message: 'Log deleted' });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async clearAllLogs(req: Request, res: Response) {
    try {
      const type = (req.query.type || 'email').toString().toLowerCase();
      let collectionName = 'emailLogs';
      if (type === 'sms') collectionName = 'smsLogs';
      if (type === 'whatsapp') collectionName = 'whatsappLogs';

      await StorageAdapter.saveCollection(collectionName, []);
      return res.json({ message: `All ${type} logs cleared` });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }
}
