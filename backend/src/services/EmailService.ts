import nodemailer from 'nodemailer';
import { StorageAdapter } from './StorageAdapter';

export interface SendEmailOptions {
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject: string;
  html: string;
  attachments?: Array<{ filename: string; path: string }>;
}

export class EmailService {
  public static async createTransporter() {
    const config = await StorageAdapter.getConfiguration();
    const emailConfig = config.email;

    return nodemailer.createTransport({
      host: emailConfig.smtpHost || 'smtp.gmail.com',
      port: Number(emailConfig.smtpPort) || 587,
      secure: Boolean(emailConfig.useSslTls && Number(emailConfig.smtpPort) === 465),
      auth: emailConfig.username ? {
        user: emailConfig.username,
        pass: emailConfig.password || ''
      } : undefined,
      tls: {
        rejectUnauthorized: false
      }
    });
  }

  public static async testConnection(customConfig?: any): Promise<{ success: boolean; message: string }> {
    try {
      let transportOptions: any;
      if (customConfig) {
        transportOptions = {
          host: customConfig.smtpHost,
          port: Number(customConfig.smtpPort),
          secure: Boolean(customConfig.useSslTls && Number(customConfig.smtpPort) === 465),
          auth: customConfig.username ? {
            user: customConfig.username,
            pass: customConfig.password || ''
          } : undefined,
          tls: { rejectUnauthorized: false }
        };
      } else {
        const config = await StorageAdapter.getConfiguration();
        transportOptions = {
          host: config.email.smtpHost,
          port: Number(config.email.smtpPort),
          secure: Boolean(config.email.useSslTls && Number(config.email.smtpPort) === 465),
          auth: config.email.username ? {
            user: config.email.username,
            pass: config.email.password || ''
          } : undefined,
          tls: { rejectUnauthorized: false }
        };
      }

      const transporter = nodemailer.createTransport(transportOptions);
      await transporter.verify();
      return { success: true, message: 'SMTP Server Connection Verified Successfully!' };
    } catch (error: any) {
      console.error('SMTP Connection Test Error:', error);
      return { success: false, message: error.message || 'Failed to connect to SMTP server' };
    }
  }

  public static async sendEmail(options: SendEmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const config = await StorageAdapter.getConfiguration();
      const transporter = await this.createTransporter();

      const sender = `"${config.email.senderName || 'GlobalTech Scheduler'}" <${config.email.senderEmail || config.email.username || 'noreply@globaltech.com'}>`;

      const mailOptions = {
        from: sender,
        to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
        cc: options.cc ? (Array.isArray(options.cc) ? options.cc.join(', ') : options.cc) : undefined,
        bcc: options.bcc ? (Array.isArray(options.bcc) ? options.bcc.join(', ') : options.bcc) : undefined,
        subject: options.subject,
        html: options.html,
        attachments: options.attachments
      };

      const info = await transporter.sendMail(mailOptions);
      return { success: true, messageId: info.messageId };
    } catch (error: any) {
      console.error('Email Dispatch Error:', error);
      return { success: false, error: error.message || 'Failed to dispatch email' };
    }
  }
}
