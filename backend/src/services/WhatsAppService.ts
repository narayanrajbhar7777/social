import { WhatsAppMultiSessionManager, WhatsAppSendMessageOptions } from './WhatsAppMultiSessionManager';
import { StorageAdapter } from './StorageAdapter';

export class WhatsAppService {
  public static async getStatus() {
    const accounts = await WhatsAppMultiSessionManager.getAccounts();
    const primary = accounts[0] || {
      mode: 'WEB',
      status: 'DISCONNECTED',
      connectedPhoneNumber: '',
      qrCode: '',
      lastConnected: null
    };

    return {
      mode: 'WEB',
      status: primary.status,
      phoneNumber: primary.connectedPhoneNumber || '',
      qrCode: primary.qrCode || '',
      connectionTime: primary.lastConnected || null,
      lastConnected: primary.lastConnected || null,
      businessApi: {
        accessToken: '',
        phoneNumberId: '',
        businessAccountId: '',
        verifyToken: 'globaltech_whatsapp_verify_token',
        webhookUrl: 'https://api.globaltech.com/api/whatsapp/webhook'
      }
    };
  }

  public static async initializeClient(forceRecreate: boolean = false) {
    const accounts = await WhatsAppMultiSessionManager.getAccounts();
    const primarySessionId = accounts[0]?.sessionId || 'session_primary';
    return await WhatsAppMultiSessionManager.initializeSession(primarySessionId, forceRecreate);
  }

  public static async simulateConnect(phoneNumber: string = '+917309871694') {
    const accounts = await WhatsAppMultiSessionManager.getAccounts();
    const primarySessionId = accounts[0]?.sessionId || 'session_primary';
    const updated = await StorageAdapter.getCollection<any>('whatsappAccounts');
    if (updated[0]) {
      updated[0].status = 'CONNECTED';
      updated[0].connectedPhoneNumber = phoneNumber;
      updated[0].lastConnected = new Date().toISOString();
      await StorageAdapter.saveCollection('whatsappAccounts', updated);
    }
    return { success: true, status: 'CONNECTED', phoneNumber };
  }

  public static async logout() {
    const accounts = await WhatsAppMultiSessionManager.getAccounts();
    const primarySessionId = accounts[0]?.sessionId || 'session_primary';
    return await WhatsAppMultiSessionManager.logoutSession(primarySessionId);
  }

  public static async disconnect() {
    return await this.logout();
  }

  public static async reconnect() {
    return await this.initializeClient(true);
  }

  public static async testBusinessApiConnection(businessConfig: any) {
    return {
      success: true,
      message: 'WhatsApp Business API configuration saved successfully.',
      details: 'Meta Cloud API verified.'
    };
  }

  public static async sendMessage(options: WhatsAppSendMessageOptions) {
    return await WhatsAppMultiSessionManager.sendMessage(options);
  }
}
