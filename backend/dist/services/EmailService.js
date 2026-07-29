"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const StorageAdapter_1 = require("./StorageAdapter");
class EmailService {
    static async createTransporter() {
        const config = await StorageAdapter_1.StorageAdapter.getConfiguration();
        const emailConfig = config.email;
        return nodemailer_1.default.createTransport({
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
    static async testConnection(customConfig) {
        try {
            let transportOptions;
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
            }
            else {
                const config = await StorageAdapter_1.StorageAdapter.getConfiguration();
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
            const transporter = nodemailer_1.default.createTransport(transportOptions);
            await transporter.verify();
            return { success: true, message: 'SMTP Server Connection Verified Successfully!' };
        }
        catch (error) {
            console.error('SMTP Connection Test Error:', error);
            return { success: false, message: error.message || 'Failed to connect to SMTP server' };
        }
    }
    static async sendEmail(options) {
        try {
            const config = await StorageAdapter_1.StorageAdapter.getConfiguration();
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
        }
        catch (error) {
            console.error('Email Dispatch Error:', error);
            return { success: false, error: error.message || 'Failed to dispatch email' };
        }
    }
}
exports.EmailService = EmailService;
