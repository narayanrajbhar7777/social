"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageAdapter = void 0;
const fs_extra_1 = __importDefault(require("fs-extra"));
const path_1 = __importDefault(require("path"));
const DATA_DIR = path_1.default.join(__dirname, '../../data');
class StorageAdapter {
    static getFilePath(collection) {
        return path_1.default.join(DATA_DIR, `${collection}.json`);
    }
    static async getCollection(collection) {
        const filePath = this.getFilePath(collection);
        try {
            if (!await fs_extra_1.default.pathExists(filePath)) {
                await fs_extra_1.default.writeJson(filePath, []);
                return [];
            }
            return await fs_extra_1.default.readJson(filePath);
        }
        catch (error) {
            console.error(`Error reading collection ${collection}:`, error);
            return [];
        }
    }
    static async saveCollection(collection, data) {
        const filePath = this.getFilePath(collection);
        try {
            await fs_extra_1.default.ensureDir(DATA_DIR);
            await fs_extra_1.default.writeJson(filePath, data, { spaces: 2 });
            return true;
        }
        catch (error) {
            console.error(`Error writing collection ${collection}:`, error);
            return false;
        }
    }
    static async getItem(collection, id) {
        const items = await this.getCollection(collection);
        return items.find(item => item.id === id) || null;
    }
    static async addItem(collection, item) {
        const items = await this.getCollection(collection);
        items.unshift(item);
        await this.saveCollection(collection, items);
        return item;
    }
    static async updateItem(collection, id, updateData) {
        const items = await this.getCollection(collection);
        const index = items.findIndex(item => item.id === id);
        if (index === -1)
            return null;
        items[index] = { ...items[index], ...updateData };
        await this.saveCollection(collection, items);
        return items[index];
    }
    static async deleteItem(collection, id) {
        let items = await this.getCollection(collection);
        const initialLength = items.length;
        items = items.filter(item => item.id !== id);
        if (items.length === initialLength)
            return false;
        return await this.saveCollection(collection, items);
    }
    static async bulkDelete(collection, ids) {
        let items = await this.getCollection(collection);
        items = items.filter(item => !ids.includes(item.id));
        return await this.saveCollection(collection, items);
    }
    static async getConfiguration() {
        const filePath = this.getFilePath('configuration');
        try {
            if (!await fs_extra_1.default.pathExists(filePath)) {
                const defaultConfig = {
                    storageMode: 'JSON',
                    promptedStorageModeOnLogin: false,
                    email: {
                        smtpHost: 'smtp.gmail.com',
                        smtpPort: 587,
                        username: 'admin01.globaltech@gmail.com',
                        password: '',
                        senderName: 'GlobalTech Notifications',
                        senderEmail: 'admin01.globaltech@gmail.com',
                        useSslTls: true
                    },
                    sms: {
                        providerName: 'Twilio / Gateway',
                        apiUrl: 'https://api.sms-gateway.com/v1/send',
                        apiKey: 'demo_key',
                        senderId: 'GLOBTECH'
                    },
                    whatsapp: {
                        mode: 'WEB',
                        status: 'DISCONNECTED',
                        phoneNumber: '',
                        sessionData: null,
                        lastConnected: null,
                        businessApi: {
                            accessToken: '',
                            phoneNumberId: '',
                            businessAccountId: '',
                            verifyToken: 'globaltech_whatsapp_verify_token',
                            webhookUrl: 'https://api.globaltech.com/api/whatsapp/webhook'
                        }
                    }
                };
                await fs_extra_1.default.writeJson(filePath, defaultConfig, { spaces: 2 });
                return defaultConfig;
            }
            return await fs_extra_1.default.readJson(filePath);
        }
        catch (error) {
            console.error('Error reading configuration:', error);
            throw error;
        }
    }
    static async saveConfiguration(config) {
        const current = await this.getConfiguration();
        const updated = { ...current, ...config };
        await fs_extra_1.default.writeJson(this.getFilePath('configuration'), updated, { spaces: 2 });
        return updated;
    }
    static async getDatabaseConfig() {
        const filePath = this.getFilePath('database');
        try {
            if (!await fs_extra_1.default.pathExists(filePath)) {
                const defaultDb = {
                    dbType: 'PostgreSQL',
                    host: 'localhost',
                    port: 5432,
                    databaseName: 'scheduler_db',
                    username: 'postgres',
                    password: '',
                    isConnected: false,
                    lastTested: null
                };
                await fs_extra_1.default.writeJson(filePath, defaultDb, { spaces: 2 });
                return defaultDb;
            }
            return await fs_extra_1.default.readJson(filePath);
        }
        catch (error) {
            console.error('Error reading database config:', error);
            throw error;
        }
    }
    static async saveDatabaseConfig(config) {
        const current = await this.getDatabaseConfig();
        const updated = { ...current, ...config };
        await fs_extra_1.default.writeJson(this.getFilePath('database'), updated, { spaces: 2 });
        return updated;
    }
}
exports.StorageAdapter = StorageAdapter;
