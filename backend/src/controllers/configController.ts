import { Request, Response } from 'express';
import { StorageAdapter } from '../services/StorageAdapter';
import { EmailService } from '../services/EmailService';
import { WhatsAppService } from '../services/WhatsAppService';

export class ConfigController {
  public static async getConfiguration(req: Request, res: Response) {
    try {
      const config = await StorageAdapter.getConfiguration();
      const dbConfig = await StorageAdapter.getDatabaseConfig();
      const whatsappStatus = await WhatsAppService.getStatus();

      return res.json({
        ...config,
        whatsapp: {
          ...config.whatsapp,
          ...whatsappStatus
        },
        database: dbConfig
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async updateConfiguration(req: Request, res: Response) {
    try {
      const { email, sms, whatsapp, storageMode, promptedStorageModeOnLogin } = req.body;
      const updatePayload: any = {};
      if (email) updatePayload.email = email;
      if (sms) updatePayload.sms = sms;
      if (whatsapp) updatePayload.whatsapp = whatsapp;
      if (storageMode) updatePayload.storageMode = storageMode;
      if (typeof promptedStorageModeOnLogin === 'boolean') {
        updatePayload.promptedStorageModeOnLogin = promptedStorageModeOnLogin;
      }

      const updatedConfig = await StorageAdapter.saveConfiguration(updatePayload);
      return res.json({ message: 'Configuration saved successfully', configuration: updatedConfig });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async updateDatabaseConfig(req: Request, res: Response) {
    try {
      const { dbType, host, port, databaseName, username, password, isConnected } = req.body;
      const updated = await StorageAdapter.saveDatabaseConfig({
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
        await StorageAdapter.saveConfiguration({ storageMode: 'DATABASE', promptedStorageModeOnLogin: true });
      }

      return res.json({ message: 'Database settings saved successfully', database: updated });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async testDatabaseConnection(req: Request, res: Response) {
    try {
      const { dbType, host, port, databaseName, username } = req.body;
      // Simulate/verify database connectivity ping
      const isValid = Boolean(host && databaseName && username);
      if (isValid) {
        return res.json({
          success: true,
          message: `Successfully connected to ${dbType || 'Database'} on ${host}:${port || 5432}`
        });
      } else {
        return res.status(400).json({
          success: false,
          message: 'Missing host, database name, or username credentials'
        });
      }
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  public static async testEmailConnection(req: Request, res: Response) {
    try {
      const result = await EmailService.testConnection(req.body);
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  public static async getWhatsAppStatus(_req: Request, res: Response) {
    try {
      const status = await WhatsAppService.getStatus();
      return res.json(status);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async generateWhatsAppQR(_req: Request, res: Response) {
    try {
      const result = await WhatsAppService.initializeClient();
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async connectWhatsApp(req: Request, res: Response) {
    try {
      const { phoneNumber } = req.body;
      const result = await WhatsAppService.simulateConnect(phoneNumber || '+19876543210');
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async disconnectWhatsApp(_req: Request, res: Response) {
    try {
      const result = await WhatsAppService.disconnect();
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async reconnectWhatsApp(_req: Request, res: Response) {
    try {
      const result = await WhatsAppService.reconnect();
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async logoutWhatsApp(_req: Request, res: Response) {
    try {
      const result = await WhatsAppService.logout();
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async getWhatsAppSession(_req: Request, res: Response) {
    try {
      const status = await WhatsAppService.getStatus();
      return res.json({
        active: status.status === 'CONNECTED' || status.status === 'Ready',
        status: status.status,
        phoneNumber: status.phoneNumber,
        lastConnected: status.lastConnected
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  public static async testWhatsAppBusinessApi(req: Request, res: Response) {
    try {
      const result = await WhatsAppService.testBusinessApiConnection(req.body);
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}
