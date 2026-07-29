"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailSchedulerController = void 0;
const uuid_1 = require("uuid");
const StorageAdapter_1 = require("../services/StorageAdapter");
const SchedulerEngine_1 = require("../scheduler/SchedulerEngine");
class EmailSchedulerController {
    static async getAll(req, res) {
        try {
            const schedulers = await StorageAdapter_1.StorageAdapter.getCollection('emailSchedulers');
            return res.json(schedulers);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async create(req, res) {
        try {
            const { title, to, cc, bcc, subject, message, templateId, priority, scheduleType, cronExpression, startDate, endDate, timeZone } = req.body;
            if (!subject || !message || (!to && !req.body.recipients)) {
                return res.status(400).json({ error: 'Recipients, subject, and message are required' });
            }
            const recipientsList = Array.isArray(to) ? to : (typeof to === 'string' ? to.split(',').map(s => s.trim()) : []);
            const newScheduler = {
                id: `sch_email_${(0, uuid_1.v4)().substring(0, 8)}`,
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
            const saved = await StorageAdapter_1.StorageAdapter.addItem('emailSchedulers', newScheduler);
            if (scheduleType === 'Quick Send') {
                // Trigger quick send execution in background
                setImmediate(async () => {
                    await SchedulerEngine_1.SchedulerEngine.executeEmailJob(saved.id);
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
            const updated = await StorageAdapter_1.StorageAdapter.updateItem('emailSchedulers', id, req.body);
            if (!updated)
                return res.status(404).json({ error: 'Email scheduler not found' });
            return res.json(updated);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async delete(req, res) {
        try {
            const { id } = req.params;
            const success = await StorageAdapter_1.StorageAdapter.deleteItem('emailSchedulers', id);
            if (!success)
                return res.status(404).json({ error: 'Email scheduler not found' });
            return res.json({ message: 'Email scheduler deleted' });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async quickSend(req, res) {
        try {
            const { id } = req.params;
            const result = await SchedulerEngine_1.SchedulerEngine.executeEmailJob(id);
            return res.json(result);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async toggleStatus(req, res) {
        try {
            const { id } = req.params;
            const { action } = req.body; // pause, resume, retry
            const scheduler = await StorageAdapter_1.StorageAdapter.getItem('emailSchedulers', id);
            if (!scheduler)
                return res.status(404).json({ error: 'Scheduler not found' });
            let newStatus = scheduler.status;
            if (action === 'pause')
                newStatus = 'Paused';
            if (action === 'resume')
                newStatus = 'Running';
            if (action === 'retry') {
                newStatus = 'Pending';
                setImmediate(async () => {
                    await SchedulerEngine_1.SchedulerEngine.executeEmailJob(id);
                });
            }
            const updated = await StorageAdapter_1.StorageAdapter.updateItem('emailSchedulers', id, { status: newStatus });
            return res.json({ message: `Scheduler updated to ${newStatus}`, scheduler: updated });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
}
exports.EmailSchedulerController = EmailSchedulerController;
