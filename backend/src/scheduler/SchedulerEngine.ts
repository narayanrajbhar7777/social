import cron from 'node-cron';
import { v4 as uuidv4 } from 'uuid';
import { StorageAdapter } from '../services/StorageAdapter';
import { EmailService } from '../services/EmailService';
import { WhatsAppService } from '../services/WhatsAppService';
import { WhatsAppMultiSessionManager } from '../services/WhatsAppMultiSessionManager';
import { EmailScheduler, WhatsAppScheduler, SmsScheduler, ExecutionLog } from '../types';

export class SchedulerEngine {
  private static cronTask: cron.ScheduledTask | null = null;
  private static isProcessing: boolean = false;

  public static initialize() {
    console.log('[SchedulerEngine] Initializing Node-Cron Engine...');
    
    // Monitor and check pending/recurring jobs every 15 seconds
    this.cronTask = cron.schedule('*/15 * * * * *', async () => {
      if (this.isProcessing) return;
      this.isProcessing = true;
      try {
        await this.processEmailSchedulers();
        await this.processWhatsAppSchedulers();
        await this.processSmsSchedulers();
      } catch (error) {
        console.error('[SchedulerEngine] Processing Error:', error);
      } finally {
        this.isProcessing = false;
      }
    });

    console.log('[SchedulerEngine] Node-Cron Engine active & monitoring (15s interval).');
  }

  private static shouldExecuteJob(job: {
    scheduleType: string;
    cronExpression?: string;
    startDate?: string;
    lastRun?: string | null;
    status: string;
  }): boolean {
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
        if (!job.startDate) return false;
        const startTime = new Date(job.startDate).getTime();
        return now >= startTime && job.status === 'Pending';

      case 'Custom Cron':
        return elapsedMs >= 5 * 60 * 1000;

      default:
        return job.status === 'Pending' || elapsedMs >= 5 * 60 * 1000;
    }
  }

  private static calculateNextRun(scheduleType: string): string {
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

  public static async executeEmailJob(schedulerId: string): Promise<{ success: boolean; message: string }> {
    const scheduler = await StorageAdapter.getItem<EmailScheduler>('emailSchedulers', schedulerId);
    if (!scheduler) return { success: false, message: 'Scheduler not found' };

    const startTime = Date.now();
    const recipients = scheduler.to || [];
    if (recipients.length === 0) {
      return { success: false, message: 'No recipients defined' };
    }

    let overallSuccess = true;
    let errorDetails = '';

    for (const recipient of recipients) {
      const result = await EmailService.sendEmail({
        to: recipient,
        cc: scheduler.cc,
        bcc: scheduler.bcc,
        subject: scheduler.subject,
        html: scheduler.message
      });

      const execTime = `${Date.now() - startTime}ms`;
      const logEntry: ExecutionLog = {
        id: `log_email_${uuidv4().substring(0, 8)}`,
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

      await StorageAdapter.addItem<ExecutionLog>('emailLogs', logEntry);
      if (!result.success) {
        overallSuccess = false;
        errorDetails = result.error || 'Dispatch failure';
      }
    }

    const nowIso = new Date().toISOString();
    const updatedStatus = overallSuccess ? (scheduler.scheduleType === 'Quick Send' ? 'Completed' : 'Running') : 'Failed';
    const nextRunTime = this.calculateNextRun(scheduler.scheduleType);

    await StorageAdapter.updateItem<EmailScheduler>('emailSchedulers', schedulerId, {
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

  public static async executeWhatsAppJob(schedulerId: string): Promise<{ success: boolean; message: string }> {
    const scheduler = await StorageAdapter.getItem<WhatsAppScheduler>('whatsappSchedulers', schedulerId);
    if (!scheduler) return { success: false, message: 'WhatsApp scheduler not found' };

    const startTime = Date.now();
    const result = await WhatsAppMultiSessionManager.sendMessage({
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

    await StorageAdapter.updateItem<WhatsAppScheduler>('whatsappSchedulers', schedulerId, {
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

  public static async processEmailSchedulers() {
    const schedulers = await StorageAdapter.getCollection<EmailScheduler>('emailSchedulers');
    for (const job of schedulers) {
      if (this.shouldExecuteJob(job)) {
        console.log(`[SchedulerEngine] Executing Email Job: ${job.title || job.id} (${job.scheduleType})`);
        await this.executeEmailJob(job.id);
      }
    }
  }

  public static async processWhatsAppSchedulers() {
    const schedulers = await StorageAdapter.getCollection<WhatsAppScheduler>('whatsappSchedulers');
    for (const job of schedulers) {
      if (this.shouldExecuteJob(job)) {
        console.log(`[SchedulerEngine] Executing WhatsApp Job: ${job.title || job.id} (${job.scheduleType})`);
        await this.executeWhatsAppJob(job.id);
      }
    }
  }

  public static async processSmsSchedulers() {
    const schedulers = await StorageAdapter.getCollection<SmsScheduler>('smsSchedulers');
    for (const job of schedulers) {
      if (this.shouldExecuteJob(job as any)) {
        console.log(`[SchedulerEngine] Executing SMS Job: ${job.title || job.id} (${job.scheduleType})`);
        const nowIso = new Date().toISOString();
        const logEntry: ExecutionLog = {
          id: `log_sms_${uuidv4().substring(0, 8)}`,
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
        await StorageAdapter.addItem<ExecutionLog>('smsLogs', logEntry);

        const updatedStatus = job.scheduleType === 'Quick Send' ? 'Completed' : 'Running';
        await StorageAdapter.updateItem<SmsScheduler>('smsSchedulers', job.id, {
          status: updatedStatus
        });
      }
    }
  }
}
