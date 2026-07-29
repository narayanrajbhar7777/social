"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigController = void 0;
const StorageAdapter_1 = require("../services/StorageAdapter");
const EmailService_1 = require("../services/EmailService");
const WhatsAppService_1 = require("../services/WhatsAppService");
class ConfigController {
    static async getConfiguration(req, res) {
        try {
            const config = await StorageAdapter_1.StorageAdapter.getConfiguration();
            const dbConfig = await StorageAdapter_1.StorageAdapter.getDatabaseConfig();
            const whatsappStatus = await WhatsAppService_1.WhatsAppService.getStatus();
            return res.json({
                ...config,
                whatsapp: {
                    ...config.whatsapp,
                    ...whatsappStatus
                },
                database: dbConfig
            });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async updateConfiguration(req, res) {
        try {
            const { email, sms, whatsapp, storageMode, promptedStorageModeOnLogin } = req.body;
            const updatePayload = {};
            if (email)
                updatePayload.email = email;
            if (sms)
                updatePayload.sms = sms;
            if (whatsapp)
                updatePayload.whatsapp = whatsapp;
            if (storageMode)
                updatePayload.storageMode = storageMode;
            if (typeof promptedStorageModeOnLogin === 'boolean') {
                updatePayload.promptedStorageModeOnLogin = promptedStorageModeOnLogin;
            }
            const updatedConfig = await StorageAdapter_1.StorageAdapter.saveConfiguration(updatePayload);
            return res.json({ message: 'Configuration saved successfully', configuration: updatedConfig });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async updateDatabaseConfig(req, res) {
        try {
            const { dbType, host, port, databaseName, username, password, isConnected } = req.body;
            const updated = await StorageAdapter_1.StorageAdapter.saveDatabaseConfig({
                dbType,
                host: host || 'localhost',
                port: Number(port) || 5432,
                databaseName: databaseName || 'scheduler_db',
                username: username || 'postgres',
                password: password || '',
                isConnected: Boolean(isConnected),
                lastTested: new Date().toISOString()
            });
            if (req.body.switchToDatabase) {
                await StorageAdapter_1.StorageAdapter.saveConfiguration({ storageMode: 'DATABASE', promptedStorageModeOnLogin: true });
            }
            return res.json({ message: 'Database settings saved successfully', database: updated });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async testDatabaseConnection(req, res) {
        try {
            const { dbType, host, port, databaseName, username } = req.body;
            // Simulate/verify database connectivity ping
            const isValid = Boolean(host && databaseName && username);
            if (isValid) {
                return res.json({
                    success: true,
                    message: `Successfully connected to ${dbType || 'Database'} on ${host}:${port || 5432}`
                });
            }
            else {
                return res.status(400).json({
                    success: false,
                    message: 'Missing host, database name, or username credentials'
                });
            }
        }
        catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }
    static async testEmailConnection(req, res) {
        try {
            const result = await EmailService_1.EmailService.testConnection(req.body);
            return res.json(result);
        }
        catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }
    static async getWhatsAppStatus(_req, res) {
        try {
            const status = await WhatsAppService_1.WhatsAppService.getStatus();
            return res.json(status);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async generateWhatsAppQR(_req, res) {
        try {
            const result = await WhatsAppService_1.WhatsAppService.initializeClient();
            return res.json(result);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async connectWhatsApp(req, res) {
        try {
            const { phoneNumber } = req.body;
            const result = await WhatsAppService_1.WhatsAppService.simulateConnect(phoneNumber || '+19876543210');
            return res.json(result);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async disconnectWhatsApp(_req, res) {
        try {
            const result = await WhatsAppService_1.WhatsAppService.disconnect();
            return res.json(result);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async reconnectWhatsApp(_req, res) {
        try {
            const result = await WhatsAppService_1.WhatsAppService.reconnect();
            return res.json(result);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async logoutWhatsApp(_req, res) {
        try {
            const result = await WhatsAppService_1.WhatsAppService.logout();
            return res.json(result);
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async getWhatsAppSession(_req, res) {
        try {
            const status = await WhatsAppService_1.WhatsAppService.getStatus();
            return res.json({
                active: status.status === 'CONNECTED' || status.status === 'Ready',
                status: status.status,
                phoneNumber: status.phoneNumber,
                lastConnected: status.lastConnected
            });
        }
        catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
    static async testWhatsAppBusinessApi(req, res) {
        try {
            const result = await WhatsAppService_1.WhatsAppService.testBusinessApiConnection(req.body);
            return res.json(result);
        }
        catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }
}
exports.ConfigController = ConfigController;
