"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppSchedulerController = void 0;
const uuid_1 = require("uuid");
const StorageAdapter_1 = require("../services/StorageAdapter");
const SchedulerEngine_1 = require("../scheduler/SchedulerEngine");
const WhatsAppService_1 = require("../services/WhatsAppService");
class WhatsAppSchedulerController {
    static async getAll(req, res) {
        try {
            const schedulers = await StorageAdapter_1.StorageAdapter.getCollection('whatsappSchedulers');
            return res.json(schedulers);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async create(req, res) {
        try {
            const { title, recipient, message, templateId, mediaUrl, mediaType, caption, scheduleType, cronExpression } = req.body;
            if (!recipient || !message) {
                return res.status(400).json({ error: 'Recipient and message are required' });
            }
            const newScheduler = {
                id: `sch_wa_${(0, uuid_1.v4)().substring(0, 8)}`,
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
            const saved = await StorageAdapter_1.StorageAdapter.addItem('whatsappSchedulers', newScheduler);
            if (scheduleType === 'Quick Send') {
                setImmediate(async () => {
                    await SchedulerEngine_1.SchedulerEngine.executeWhatsAppJob(saved.id);
                });
            }
            return res.status(201).json(saved);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async update(req, res) {
        try {
            const { id } = req.params;
            const updated = await StorageAdapter_1.StorageAdapter.updateItem('whatsappSchedulers', id, req.body);
            if (!updated)
                return res.status(404).json({ error: 'WhatsApp scheduler not found' });
            return res.json(updated);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async delete(req, res) {
        try {
            const { id } = req.params;
            const success = await StorageAdapter_1.StorageAdapter.deleteItem('whatsappSchedulers', id);
            if (!success)
                return res.status(404).json({ error: 'WhatsApp scheduler not found' });
            return res.json({ message: 'WhatsApp scheduler deleted' });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async quickSend(req, res) {
        try {
            const { id } = req.params;
            const result = await SchedulerEngine_1.SchedulerEngine.executeWhatsAppJob(id);
            return res.json(result);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async sendNow(req, res) {
        try {
            const { recipient, message, mediaUrl, mediaPath, mediaType, caption, variables, schedulerName } = req.body;
            if (!recipient || !message) {
                return res.status(400).json({ error: 'Recipient and message are required' });
            }
            const result = await WhatsAppService_1.WhatsAppService.sendMessage({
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
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async toggleStatus(req, res) {
        try {
            const { id } = req.params;
            const { action } = req.body;
            const scheduler = await StorageAdapter_1.StorageAdapter.getItem('whatsappSchedulers', id);
            if (!scheduler)
                return res.status(404).json({ error: 'WhatsApp scheduler not found' });
            let newStatus = scheduler.status;
            if (action === 'pause')
                newStatus = 'Paused';
            if (action === 'resume')
                newStatus = 'Running';
            if (action === 'retry') {
                newStatus = 'Pending';
                setImmediate(async () => {
                    await SchedulerEngine_1.SchedulerEngine.executeWhatsAppJob(id);
                });
            }
            const updated = await StorageAdapter_1.StorageAdapter.updateItem('whatsappSchedulers', id, { status: newStatus });
            return res.json({ message: `Scheduler status updated to ${newStatus}`, scheduler: updated });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
}
exports.WhatsAppSchedulerController = WhatsAppSchedulerController;
