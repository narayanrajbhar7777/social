import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { StorageAdapter } from '../services/StorageAdapter';
import { SchedulerEngine } from '../scheduler/SchedulerEngine';
import { WhatsAppService } from '../services/WhatsAppService';
import { WhatsAppScheduler } from '../types';

export class WhatsAppSchedulerController {
  public static async getAll(req: Request, res: Response) {
    try {
      const schedulers = await StorageAdapter.getCollection<WhatsAppScheduler>('whatsappSchedulers');
      return res.json(schedulers);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async create(req: Request, res: Response) {
    try {
      const {
        title, recipient, message, templateId, mediaUrl, mediaType, caption, scheduleType, cronExpression
      } = req.body;

      if (!recipient || !message) {
        return res.status(400).json({ error: 'Recipient and message are required' });
      }

      const newScheduler: WhatsAppScheduler = {
        id: `sch_wa_${uuidv4().substring(0, 8)}`,
        title: title || `WhatsApp to ${recipient}`,
        recipient,
        templateId: templateId || '',
        message,
        mediaUrl: mediaUrl || '',
        mediaType: mediaType || 'none',
        caption: caption || '',
        scheduleType: scheduleType || 'Quick Send',
        cronExpression: cronExpression || '',
        status: 'Pending',
        createdAt: new Date().toISOString()
      };

      const saved = await StorageAdapter.addItem<WhatsAppScheduler>('whatsappSchedulers', newScheduler);

      if (scheduleType === 'Quick Send') {
        setImmediate(async () => {
          await SchedulerEngine.executeWhatsAppJob(saved.id);
        });
      }

      return res.status(201).json(saved);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updated = await StorageAdapter.updateItem<WhatsAppScheduler>('whatsappSchedulers', id, req.body);
      if (!updated) return res.status(404).json({ error: 'WhatsApp scheduler not found' });
      return res.json(updated);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const success = await StorageAdapter.deleteItem<WhatsAppScheduler>('whatsappSchedulers', id);
      if (!success) return res.status(404).json({ error: 'WhatsApp scheduler not found' });
      return res.json({ message: 'WhatsApp scheduler deleted' });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async quickSend(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await SchedulerEngine.executeWhatsAppJob(id);
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async sendNow(req: Request, res: Response) {
    try {
      const { recipient, message, mediaUrl, mediaPath, mediaType, caption, variables, schedulerName } = req.body;
      if (!recipient || !message) {
        return res.status(400).json({ error: 'Recipient and message are required' });
      }

      const result = await WhatsAppService.sendMessage({
        recipient,
        message,
        mediaUrl,
        mediaPath,
        mediaType,
        caption,
        variables,
        schedulerName: schedulerName || 'Manual Direct Send'
      });

      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async toggleStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { action } = req.body;

      const scheduler = await StorageAdapter.getItem<WhatsAppScheduler>('whatsappSchedulers', id);
      if (!scheduler) return res.status(404).json({ error: 'WhatsApp scheduler not found' });

      let newStatus = scheduler.status;
      if (action === 'pause') newStatus = 'Paused';
      if (action === 'resume') newStatus = 'Running';
      if (action === 'retry') {
        newStatus = 'Pending';
        setImmediate(async () => {
          await SchedulerEngine.executeWhatsAppJob(id);
        });
      }

      const updated = await StorageAdapter.updateItem<WhatsAppScheduler>('whatsappSchedulers', id, { status: newStatus });
      return res.json({ message: `Scheduler status updated to ${newStatus}`, scheduler: updated });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }
}
