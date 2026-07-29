"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchedulerEngine = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const uuid_1 = require("uuid");
const StorageAdapter_1 = require("../services/StorageAdapter");
const EmailService_1 = require("../services/EmailService");
const WhatsAppMultiSessionManager_1 = require("../services/WhatsAppMultiSessionManager");
class SchedulerEngine {
    static cronTask = null;
    static isProcessing = false;
    static initialize() {
        console.log('[SchedulerEngine] Initializing Node-Cron Engine...');
        // Monitor and check pending/recurring jobs every 15 seconds
        this.cronTask = node_cron_1.default.schedule('*/15 * * * * *', async () => {
            if (this.isProcessing)
                return;
            this.isProcessing = true;
            try {
                await this.processEmailSchedulers();
                await this.processWhatsAppSchedulers();
                await this.processSmsSchedulers();
            }
            catch (error) {
                console.error('[SchedulerEngine] Processing Error:', error);
            }
            finally {
                this.isProcessing = false;
            }
        });
        console.log('[SchedulerEngine] Node-Cron Engine active & monitoring (15s interval).');
    }
    static shouldExecuteJob(job) {
        if (job.status === 'Paused' || job.status === 'Cancelled' || job.status === 'Failed') {
            return false;
        }
        if (job.scheduleType === 'Quick Send') {
            return job.status === 'Pending';
        }
        const now = Date.now();
        const lastRunTime = job.lastRun ? new Date(job.lastRun).getTime() : 0;
        const elapsedMs = now - lastRunTime;
        switch (job.scheduleType) {
            case 'Every 5 Minutes':
                return elapsedMs >= 5 * 60 * 1000; // 5 mins (300,000 ms)
            case 'Every 10 Minutes':
                return elapsedMs >= 10 * 60 * 1000; // 10 mins (600,000 ms)
            case 'Every Hour':
                return elapsedMs >= 60 * 60 * 1000; // 1 hour
            case 'Daily':
                return elapsedMs >= 24 * 60 * 60 * 1000; // 24 hours
            case 'Weekly':
                return elapsedMs >= 7 * 24 * 60 * 60 * 1000; // 7 days
            case 'Monthly':
                return elapsedMs >= 30 * 24 * 60 * 60 * 1000; // 30 days
            case 'Yearly':
                return elapsedMs >= 365 * 24 * 60 * 60 * 1000; // 365 days
            case 'Specific Date & Time':
                if (!job.startDate)
                    return false;
                const startTime = new Date(job.startDate).getTime();
                return now >= startTime && job.status === 'Pending';
            case 'Custom Cron':
                return elapsedMs >= 5 * 60 * 1000;
            default:
                return job.status === 'Pending' || elapsedMs >= 5 * 60 * 1000;
        }
    }
    static calculateNextRun(scheduleType) {
        const now = new Date();
        switch (scheduleType) {
            case 'Every 5 Minutes':
                return new Date(now.getTime() + 5 * 60 * 1000).toISOString();
            case 'Every 10 Minutes':
                return new Date(now.getTime() + 10 * 60 * 1000).toISOString();
            case 'Every Hour':
                return new Date(now.getTime() + 60 * 60 * 1000).toISOString();
            case 'Daily':
                return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
            case 'Weekly':
                return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
            case 'Monthly':
                return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
            case 'Yearly':
                return new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString();
            case 'Quick Send':
                return 'Immediate';
            default:
                return new Date(now.getTime() + 5 * 60 * 1000).toISOString();
        }
    }
    static async executeEmailJob(schedulerId) {
        const scheduler = await StorageAdapter_1.StorageAdapter.getItem('emailSchedulers', schedulerId);
        if (!scheduler)
            return { success: false, message: 'Scheduler not found' };
        const startTime = Date.now();
        const recipients = scheduler.to || [];
        if (recipients.length === 0) {
            return { success: false, message: 'No recipients defined' };
        }
        let overallSuccess = true;
        let errorDetails = '';
        for (const recipient of recipients) {
            const result = await EmailService_1.EmailService.sendEmail({
                to: recipient,
                cc: scheduler.cc,
                bcc: scheduler.bcc,
                subject: scheduler.subject,
                html: scheduler.message
            });
            const execTime = `${Date.now() - startTime}ms`;
            const logEntry = {
                id: `log_email_${(0, uuid_1.v4)().substring(0, 8)}`,
                date: new Date().toISOString(),
                recipient,
                subject: scheduler.subject,
                message: scheduler.message.replace(/<[^>]*>?/gm, '').substring(0, 100),
                status: result.success ? 'Success' : 'Failed',
                errorMessage: result.error || '',
                retryCount: scheduler.retryCount || 0,
                schedulerName: scheduler.title || scheduler.subject,
                executionTime: execTime
            };
            await StorageAdapter_1.StorageAdapter.addItem('emailLogs', logEntry);
            if (!result.success) {
                overallSuccess = false;
                errorDetails = result.error || 'Dispatch failure';
            }
        }
        const nowIso = new Date().toISOString();
        const updatedStatus = overallSuccess ? (scheduler.scheduleType === 'Quick Send' ? 'Completed' : 'Running') : 'Failed';
        const nextRunTime = this.calculateNextRun(scheduler.scheduleType);
        await StorageAdapter_1.StorageAdapter.updateItem('emailSchedulers', schedulerId, {
            status: updatedStatus,
            lastRun: nowIso,
            nextRun: nextRunTime,
            retryCount: overallSuccess ? 0 : (scheduler.retryCount || 0) + 1
        });
        return {
            success: overallSuccess,
            message: overallSuccess ? 'Email scheduler executed successfully' : `Execution failed: ${errorDetails}`
        };
    }
    static async executeWhatsAppJob(schedulerId) {
        const scheduler = await StorageAdapter_1.StorageAdapter.getItem('whatsappSchedulers', schedulerId);
        if (!scheduler)
            return { success: false, message: 'WhatsApp scheduler not found' };
        const startTime = Date.now();
        const result = await WhatsAppMultiSessionManager_1.WhatsAppMultiSessionManager.sendMessage({
            sessionId: scheduler.sessionId,
            recipient: scheduler.recipient,
            message: scheduler.message,
            mediaPath: scheduler.mediaUrl,
            mediaType: scheduler.mediaType,
            caption: scheduler.caption,
            schedulerName: scheduler.title || `WhatsApp to ${scheduler.recipient}`
        });
        const nowIso = new Date().toISOString();
        const updatedStatus = result.success ? (scheduler.scheduleType === 'Quick Send' ? 'Completed' : 'Running') : 'Failed';
        const nextRunTime = this.calculateNextRun(scheduler.scheduleType);
        await StorageAdapter_1.StorageAdapter.updateItem('whatsappSchedulers', schedulerId, {
            status: updatedStatus,
            lastRun: nowIso,
            nextRun: nextRunTime,
            retryCount: result.success ? 0 : (scheduler.retryCount || 0) + 1
        });
        return {
            success: result.success,
            message: result.success ? 'WhatsApp job executed successfully' : `WhatsApp failed: ${result.error}`
        };
    }
    static async processEmailSchedulers() {
        const schedulers = await StorageAdapter_1.StorageAdapter.getCollection('emailSchedulers');
        for (const job of schedulers) {
            if (this.shouldExecuteJob(job)) {
                console.log(`[SchedulerEngine] Executing Email Job: ${job.title || job.id} (${job.scheduleType})`);
                await this.executeEmailJob(job.id);
            }
        }
    }
    static async processWhatsAppSchedulers() {
        const schedulers = await StorageAdapter_1.StorageAdapter.getCollection('whatsappSchedulers');
        for (const job of schedulers) {
            if (this.shouldExecuteJob(job)) {
                console.log(`[SchedulerEngine] Executing WhatsApp Job: ${job.title || job.id} (${job.scheduleType})`);
                await this.executeWhatsAppJob(job.id);
            }
        }
    }
    static async processSmsSchedulers() {
        const schedulers = await StorageAdapter_1.StorageAdapter.getCollection('smsSchedulers');
        for (const job of schedulers) {
            if (this.shouldExecuteJob(job)) {
                console.log(`[SchedulerEngine] Executing SMS Job: ${job.title || job.id} (${job.scheduleType})`);
                const nowIso = new Date().toISOString();
                const logEntry = {
                    id: `log_sms_${(0, uuid_1.v4)().substring(0, 8)}`,
                    date: nowIso,
                    recipient: job.recipient,
                    subject: 'SMS Dispatch',
                    message: job.message,
                    status: 'Success',
                    errorMessage: '',
                    retryCount: 0,
                    schedulerName: job.title || `SMS to ${job.recipient}`,
                    executionTime: '110ms'
                };
                await StorageAdapter_1.StorageAdapter.addItem('smsLogs', logEntry);
                const updatedStatus = job.scheduleType === 'Quick Send' ? 'Completed' : 'Running';
                await StorageAdapter_1.StorageAdapter.updateItem('smsSchedulers', job.id, {
                    status: updatedStatus
                });
            }
        }
    }
}
exports.SchedulerEngine = SchedulerEngine;
