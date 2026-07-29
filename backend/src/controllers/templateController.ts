import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { StorageAdapter } from '../services/StorageAdapter';
import { EmailTemplate, SmsTemplate, WhatsAppTemplate } from '../types';

export class TemplateController {
  public static async getTemplates(req: Request, res: Response) {
    try {
      const type = (req.query.type as string || 'email').toLowerCase();
      let collectionName = 'emailTemplates';
      if (type === 'sms') collectionName = 'smsTemplates';
      if (type === 'whatsapp') collectionName = 'whatsappTemplates';

      const templates = await StorageAdapter.getCollection(collectionName);
      return res.json(templates);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async createTemplate(req: Request, res: Response) {
    try {
      const { type, templateName, subject, message, variables, status } = req.body;
      const targetType = (type || 'email').toLowerCase();
      
      let collectionName = 'emailTemplates';
      let prefix = 'tpl_email';
      if (targetType === 'sms') { collectionName = 'smsTemplates'; prefix = 'tpl_sms'; }
      if (targetType === 'whatsapp') { collectionName = 'whatsappTemplates'; prefix = 'tpl_wa'; }

      const newTemplate = {
        id: `${prefix}_${uuidv4().substring(0, 8)}`,
        templateName,
        subject: subject || '',
        message,
        variables: Array.isArray(variables) ? variables : [],
        status: status || 'Active',
        createdAt: new Date().toISOString()
      };

      const saved = await StorageAdapter.addItem(collectionName, newTemplate);
      return res.status(201).json(saved);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async updateTemplate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { type } = req.body;
      const targetType = (type || 'email').toLowerCase();

      let collectionName = 'emailTemplates';
      if (targetType === 'sms') collectionName = 'smsTemplates';
      if (targetType === 'whatsapp') collectionName = 'whatsappTemplates';

      const updated = await StorageAdapter.updateItem(collectionName, id, req.body);
      if (!updated) return res.status(404).json({ error: 'Template not found' });
      return res.json(updated);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async deleteTemplate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const type = (req.query.type as string || 'email').toLowerCase();

      let collectionName = 'emailTemplates';
      if (type === 'sms') collectionName = 'smsTemplates';
      if (type === 'whatsapp') collectionName = 'whatsappTemplates';

      const success = await StorageAdapter.deleteItem(collectionName, id);
      if (!success) return res.status(404).json({ error: 'Template not found' });
      return res.json({ message: 'Template deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async duplicateTemplate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const type = (req.query.type as string || 'email').toLowerCase();

      let collectionName = 'emailTemplates';
      let prefix = 'tpl_email';
      if (type === 'sms') { collectionName = 'smsTemplates'; prefix = 'tpl_sms'; }
      if (type === 'whatsapp') { collectionName = 'whatsappTemplates'; prefix = 'tpl_wa'; }

      const existing: any = await StorageAdapter.getItem(collectionName, id);
      if (!existing) return res.status(404).json({ error: 'Source template not found' });

      const duplicated = {
        ...existing,
        id: `${prefix}_${uuidv4().substring(0, 8)}`,
        templateName: `${existing.templateName} (Copy)`,
        createdAt: new Date().toISOString()
      };

      const saved = await StorageAdapter.addItem(collectionName, duplicated);
      return res.status(201).json(saved);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }
}
