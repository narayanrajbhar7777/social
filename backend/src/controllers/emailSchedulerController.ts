import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { StorageAdapter } from '../services/StorageAdapter';
import { SchedulerEngine } from '../scheduler/SchedulerEngine';
import { EmailScheduler } from '../types';

export class EmailSchedulerController {
  public static async getAll(req: Request, res: Response) {
    try {
      const schedulers = await StorageAdapter.getCollection<EmailScheduler>('emailSchedulers');
      return res.json(schedulers);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async create(req: Request, res: Response) {
    try {
      const {
        title, to, cc, bcc, subject, message, templateId,
        priority, scheduleType, cronExpression, startDate, endDate, timeZone
      } = req.body;

      if (!subject || !message || (!to && !req.body.recipients)) {
        return res.status(400).json({ error: 'Recipients, subject, and message are required' });
      }

      const recipientsList = Array.isArray(to) ? to : (typeof to === 'string' ? to.split(',').map(s => s.trim()) : []);

      const newScheduler: EmailScheduler = {
        id: `sch_email_${uuidv4().substring(0, 8)}`,
        title: title || subject,
        to: recipientsList,
        cc: Array.isArray(cc) ? cc : (cc ? [cc] : []),
        bcc: Array.isArray(bcc) ? bcc : (bcc ? [bcc] : []),
        subject,
        message,
        attachments: [],
        templateId: templateId || '',
        priority: priority || 'Normal',
        scheduleType: scheduleType || 'Quick Send',
        cronExpression: cronExpression || '',
        startDate: startDate || new Date().toISOString(),
        endDate: endDate || '',
        timeZone: timeZone || 'UTC',
        status: 'Pending',
        retryCount: 0,
        lastRun: null,
        nextRun: scheduleType === 'Quick Send' ? 'Immediate' : new Date(Date.now() + 60000).toISOString(),
        createdAt: new Date().toISOString()
      };

      const saved = await StorageAdapter.addItem<EmailScheduler>('emailSchedulers', newScheduler);

      if (scheduleType === 'Quick Send') {
        // Trigger quick send execution in background
        setImmediate(async () => {
          await SchedulerEngine.executeEmailJob(saved.id);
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
      const updated = await StorageAdapter.updateItem<EmailScheduler>('emailSchedulers', id, req.body);
      if (!updated) return res.status(404).json({ error: 'Email scheduler not found' });
      return res.json(updated);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const success = await StorageAdapter.deleteItem<EmailScheduler>('emailSchedulers', id);
      if (!success) return res.status(404).json({ error: 'Email scheduler not found' });
      return res.json({ message: 'Email scheduler deleted' });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async quickSend(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await SchedulerEngine.executeEmailJob(id);
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async toggleStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { action } = req.body; // pause, resume, retry
      
      const scheduler = await StorageAdapter.getItem<EmailScheduler>('emailSchedulers', id);
      if (!scheduler) return res.status(404).json({ error: 'Scheduler not found' });

      let newStatus = scheduler.status;
      if (action === 'pause') newStatus = 'Paused';
      if (action === 'resume') newStatus = 'Running';
      if (action === 'retry') {
        newStatus = 'Pending';
        setImmediate(async () => {
          await SchedulerEngine.executeEmailJob(id);
        });
      }

      const updated = await StorageAdapter.updateItem<EmailScheduler>('emailSchedulers', id, { status: newStatus });
      return res.json({ message: `Scheduler updated to ${newStatus}`, scheduler: updated });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }
}
