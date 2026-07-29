"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplateController = void 0;
const uuid_1 = require("uuid");
const StorageAdapter_1 = require("../services/StorageAdapter");
class TemplateController {
    static async getTemplates(req, res) {
        try {
            const type = (req.query.type || 'email').toLowerCase();
            let collectionName = 'emailTemplates';
            if (type === 'sms')
                collectionName = 'smsTemplates';
            if (type === 'whatsapp')
                collectionName = 'whatsappTemplates';
            const templates = await StorageAdapter_1.StorageAdapter.getCollection(collectionName);
            return res.json(templates);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async createTemplate(req, res) {
        try {
            const { type, templateName, subject, message, variables, status } = req.body;
            const targetType = (type || 'email').toLowerCase();
            let collectionName = 'emailTemplates';
            let prefix = 'tpl_email';
            if (targetType === 'sms') {
                collectionName = 'smsTemplates';
                prefix = 'tpl_sms';
            }
            if (targetType === 'whatsapp') {
                collectionName = 'whatsappTemplates';
                prefix = 'tpl_wa';
            }
            const newTemplate = {
                id: `${prefix}_${(0, uuid_1.v4)().substring(0, 8)}`,
                templateName,
                subject: subject || '',
                message,
                variables: Array.isArray(variables) ? variables : [],
                status: status || 'Active',
                createdAt: new Date().toISOString()
            };
            const saved = await StorageAdapter_1.StorageAdapter.addItem(collectionName, newTemplate);
            return res.status(201).json(saved);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async updateTemplate(req, res) {
        try {
            const { id } = req.params;
            const { type } = req.body;
            const targetType = (type || 'email').toLowerCase();
            let collectionName = 'emailTemplates';
            if (targetType === 'sms')
                collectionName = 'smsTemplates';
            if (targetType === 'whatsapp')
                collectionName = 'whatsappTemplates';
            const updated = await StorageAdapter_1.StorageAdapter.updateItem(collectionName, id, req.body);
            if (!updated)
                return res.status(404).json({ error: 'Template not found' });
            return res.json(updated);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async deleteTemplate(req, res) {
        try {
            const { id } = req.params;
            const type = (req.query.type || 'email').toLowerCase();
            let collectionName = 'emailTemplates';
            if (type === 'sms')
                collectionName = 'smsTemplates';
            if (type === 'whatsapp')
                collectionName = 'whatsappTemplates';
            const success = await StorageAdapter_1.StorageAdapter.deleteItem(collectionName, id);
            if (!success)
                return res.status(404).json({ error: 'Template not found' });
            return res.json({ message: 'Template deleted successfully' });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async duplicateTemplate(req, res) {
        try {
            const { id } = req.params;
            const type = (req.query.type || 'email').toLowerCase();
            let collectionName = 'emailTemplates';
            let prefix = 'tpl_email';
            if (type === 'sms') {
                collectionName = 'smsTemplates';
                prefix = 'tpl_sms';
            }
            if (type === 'whatsapp') {
                collectionName = 'whatsappTemplates';
                prefix = 'tpl_wa';
            }
            const existing = await StorageAdapter_1.StorageAdapter.getItem(collectionName, id);
            if (!existing)
                return res.status(404).json({ error: 'Source template not found' });
            const duplicated = {
                ...existing,
                id: `${prefix}_${(0, uuid_1.v4)().substring(0, 8)}`,
                templateName: `${existing.templateName} (Copy)`,
                createdAt: new Date().toISOString()
            };
            const saved = await StorageAdapter_1.StorageAdapter.addItem(collectionName, duplicated);
            return res.status(201).json(saved);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
}
exports.TemplateController = TemplateController;
