import fs from 'fs-extra';
import path from 'path';
import { AppConfiguration, DatabaseConfiguration } from '../types';

const DATA_DIR = path.join(__dirname, '../../data');

export class StorageAdapter {
  private static getFilePath(collection: string): string {
    return path.join(DATA_DIR, `${collection}.json`);
  }

  public static async getCollection<T>(collection: string): Promise<T[]> {
    const filePath = this.getFilePath(collection);
    try {
      if (!await fs.pathExists(filePath)) {
        await fs.writeJson(filePath, []);
        return [];
      }
      return await fs.readJson(filePath);
    } catch (error) {
      console.error(`Error reading collection ${collection}:`, error);
      return [];
    }
  }

  public static async saveCollection<T>(collection: string, data: T[]): Promise<boolean> {
    const filePath = this.getFilePath(collection);
    try {
      await fs.ensureDir(DATA_DIR);
      await fs.writeJson(filePath, data, { spaces: 2 });
      return true;
    } catch (error) {
      console.error(`Error writing collection ${collection}:`, error);
      return false;
    }
  }

  public static async getItem<T extends { id: string }>(collection: string, id: string): Promise<T | null> {
    const items = await this.getCollection<T>(collection);
    return items.find(item => item.id === id) || null;
  }

  public static async addItem<T extends { id: string }>(collection: string, item: T): Promise<T> {
    const items = await this.getCollection<T>(collection);
    items.unshift(item);
    await this.saveCollection(collection, items);
    return item;
  }

  public static async updateItem<T extends { id: string }>(collection: string, id: string, updateData: Partial<T>): Promise<T | null> {
    const items = await this.getCollection<T>(collection);
    const index = items.findIndex(item => item.id === id);
    if (index === -1) return null;

    items[index] = { ...items[index], ...updateData };
    await this.saveCollection(collection, items);
    return items[index];
  }

  public static async deleteItem<T extends { id: string }>(collection: string, id: string): Promise<boolean> {
    let items = await this.getCollection<T>(collection);
    const initialLength = items.length;
    items = items.filter(item => item.id !== id);
    if (items.length === initialLength) return false;
    return await this.saveCollection(collection, items);
  }

  public static async bulkDelete<T extends { id: string }>(collection: string, ids: string[]): Promise<boolean> {
    let items = await this.getCollection<T>(collection);
    items = items.filter(item => !ids.includes(item.id));
    return await this.saveCollection(collection, items);
  }

  public static async getConfiguration(): Promise<AppConfiguration> {
    const filePath = this.getFilePath('configuration');
    try {
      if (!await fs.pathExists(filePath)) {
        const defaultConfig: AppConfiguration = {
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
        await fs.writeJson(filePath, defaultConfig, { spaces: 2 });
        return defaultConfig;
      }
      return await fs.readJson(filePath);
    } catch (error) {
      console.error('Error reading configuration:', error);
      throw error;
    }
  }

  public static async saveConfiguration(config: Partial<AppConfiguration>): Promise<AppConfiguration> {
    const current = await this.getConfiguration();
    const updated = { ...current, ...config };
    await fs.writeJson(this.getFilePath('configuration'), updated, { spaces: 2 });
    return updated;
  }

  public static async getDatabaseConfig(): Promise<DatabaseConfiguration> {
    const filePath = this.getFilePath('database');
    try {
      if (!await fs.pathExists(filePath)) {
        const defaultDb: DatabaseConfiguration = {
          dbType: 'PostgreSQL',
          host: 'localhost',
          port: 5432,
          databaseName: 'scheduler_db',
          username: 'postgres',
          password: '',
          isConnected: false,
          lastTested: null
        };
        await fs.writeJson(filePath, defaultDb, { spaces: 2 });
        return defaultDb;
      }
      return await fs.readJson(filePath);
    } catch (error) {
      console.error('Error reading database config:', error);
      throw error;
    }
  }

  public static async saveDatabaseConfig(config: Partial<DatabaseConfiguration>): Promise<DatabaseConfiguration> {
    const current = await this.getDatabaseConfig();
    const updated = { ...current, ...config };
    await fs.writeJson(this.getFilePath('database'), updated, { spaces: 2 });
    return updated;
  }
}
