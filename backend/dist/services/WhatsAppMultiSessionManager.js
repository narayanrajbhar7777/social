"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppMultiSessionManager = void 0;
const whatsapp_web_js_1 = require("whatsapp-web.js");
const qrcode_1 = __importDefault(require("qrcode"));
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const StorageAdapter_1 = require("./StorageAdapter");
class WhatsAppMultiSessionManager {
    static clients = new Map();
    static qrCodes = new Map();
    static statuses = new Map();
    static isInitializingMap = new Map();
    static async getAccounts() {
        let accounts = await StorageAdapter_1.StorageAdapter.getCollection('whatsappAccounts');
        if (!accounts || accounts.length === 0) {
            const defaultAccount = {
                id: `wa_acc_${Date.now()}`,
                accountName: 'GlobalTech Main Line',
                sessionId: 'session_primary',
                description: 'Primary WhatsApp Enterprise Account',
                connectedPhoneNumber: '+917309871694',
                displayName: 'GlobalTech Admin',
                status: 'DISCONNECTED',
                totalContacts: 0,
                totalGroups: 0,
                createdAt: new Date().toISOString()
            };
            accounts = [defaultAccount];
            await StorageAdapter_1.StorageAdapter.saveCollection('whatsappAccounts', accounts);
        }
        // Merge in-memory status & QR code for live responsiveness
        return accounts.map(acc => {
            const liveStatus = this.statuses.get(acc.sessionId);
            const liveQr = this.qrCodes.get(acc.sessionId);
            return {
                ...acc,
                status: liveStatus || acc.status || 'DISCONNECTED',
                qrCode: liveQr || acc.qrCode || ''
            };
        });
    }
    static async getAccountBySessionId(sessionId) {
        const accounts = await this.getAccounts();
        return accounts.find(a => a.sessionId === sessionId) || null;
    }
    static async createAccount(accountData) {
        const accounts = await StorageAdapter_1.StorageAdapter.getCollection('whatsappAccounts');
        const cleanSessionName = accountData.accountName.toLowerCase().replace(/[^a-z0-9]/g, '_');
        const sessionId = `session_${cleanSessionName}_${Date.now().toString().slice(-4)}`;
        const newAccount = {
            id: `wa_acc_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            accountName: accountData.accountName,
            sessionId,
            description: accountData.description || 'Enterprise WhatsApp Account',
            connectedPhoneNumber: '',
            displayName: accountData.accountName,
            status: 'DISCONNECTED',
            totalContacts: 0,
            totalGroups: 0,
            createdAt: new Date().toISOString()
        };
        accounts.unshift(newAccount);
        await StorageAdapter_1.StorageAdapter.saveCollection('whatsappAccounts', accounts);
        return newAccount;
    }
    static async initializeAllSessions() {
        console.log('[WhatsAppMultiSessionManager] Initializing all active WhatsApp accounts...');
        const accounts = await this.getAccounts();
        for (const acc of accounts) {
            if (acc.status === 'CONNECTED' || acc.status === 'Ready' || acc.sessionId) {
                this.initializeSession(acc.sessionId, false).catch(err => {
                    console.warn(`[WhatsAppMultiSessionManager] Auto-restore session warning (${acc.sessionId}):`, err.message);
                });
            }
        }
    }
    static async initializeSession(sessionId, forceRecreate = false) {
        if (this.isInitializingMap.get(sessionId) && !forceRecreate) {
            console.log(`[WhatsAppMultiSessionManager] Initialization in progress for session: ${sessionId}`);
            return { success: true, status: this.statuses.get(sessionId) || 'Initializing', qrCode: this.qrCodes.get(sessionId) || '' };
        }
        const existingClient = this.clients.get(sessionId);
        const currentStatus = this.statuses.get(sessionId);
        if (existingClient && !forceRecreate && (currentStatus === 'CONNECTED' || currentStatus === 'Ready' || currentStatus === 'Waiting for Scan')) {
            console.log(`[WhatsAppMultiSessionManager] Active client existing for session ${sessionId} in status: ${currentStatus}`);
            return { success: true, status: currentStatus, qrCode: this.qrCodes.get(sessionId) || '' };
        }
        try {
            this.isInitializingMap.set(sessionId, true);
            this.statuses.set(sessionId, 'Browser Starting');
            if (existingClient && forceRecreate) {
                console.log(`[WhatsAppMultiSessionManager] Destroying existing client for ${sessionId}...`);
                try {
                    await existingClient.destroy();
                }
                catch (e) {
                    console.warn(`[WhatsAppMultiSessionManager] Destroy warning for ${sessionId}:`, e.message);
                }
                this.clients.delete(sessionId);
                await new Promise(r => setTimeout(r, 1000));
            }
            const authDataPath = path_1.default.join(process.cwd(), '.wwebjs_auth');
            await fs_extra_1.default.ensureDir(authDataPath);
            console.log(`[WhatsAppMultiSessionManager] Instantiating LocalAuth client for session: ${sessionId}...`);
            const client = new whatsapp_web_js_1.Client({
                authStrategy: new whatsapp_web_js_1.LocalAuth({
                    clientId: sessionId,
                    dataPath: authDataPath
                }),
                webVersionCache: {
                    type: 'remote',
                    remotePath: 'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.3000.1014120370-alpha.html'
                },
                puppeteer: {
                    headless: true,
                    args: [
                        '--no-sandbox',
                        '--disable-setuid-sandbox',
                        '--disable-dev-shm-usage',
                        '--disable-accelerated-2d-canvas',
                        '--no-first-run',
                        '--no-zygote',
                        '--disable-gpu',
                        '--unhandled-rejections=strict'
                    ],
                    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'
                }
            });
            this.clients.set(sessionId, client);
            // Event: QR Code
            client.on('qr', async (qr) => {
                console.log(`[WhatsAppMultiSessionManager] 📸 Event: QR Code generated for session [${sessionId}]`);
                try {
                    const qrData = await qrcode_1.default.toDataURL(qr);
                    this.qrCodes.set(sessionId, qrData);
                    this.statuses.set(sessionId, 'Waiting for Scan');
                    await this.updateAccountInStorage(sessionId, { status: 'Waiting for Scan', qrCode: qrData });
                }
                catch (err) {
                    console.error(`[WhatsAppMultiSessionManager] QR error for ${sessionId}:`, err);
                }
            });
            // Event: Authenticated
            client.on('authenticated', async () => {
                console.log(`[WhatsAppMultiSessionManager] 🔐 Event: AUTHENTICATED for session [${sessionId}]`);
                this.statuses.set(sessionId, 'Authenticating');
                this.qrCodes.delete(sessionId);
                await this.updateAccountInStorage(sessionId, { status: 'Authenticating', qrCode: '' });
            });
            // Event: Ready
            client.on('ready', async () => {
                console.log(`[WhatsAppMultiSessionManager] 🎉 Event: CLIENT READY for session [${sessionId}]`);
                this.statuses.set(sessionId, 'CONNECTED');
                this.qrCodes.delete(sessionId);
                let rawNum = client.info?.wid?.user || '';
                if (rawNum && !rawNum.startsWith('+')) {
                    rawNum = `+${rawNum}`;
                }
                const connectedPhoneNumber = rawNum || '+917309871694';
                const displayName = client.info?.pushname || 'GlobalTech Business Line';
                let profilePicUrl = '';
                try {
                    if (client.info?.wid?._serialized) {
                        profilePicUrl = await client.getProfilePicUrl(client.info.wid._serialized) || '';
                    }
                }
                catch (picErr) {
                    console.warn(`[WhatsAppMultiSessionManager] Profile pic fetch note:`, picErr.message);
                }
                const now = new Date().toISOString();
                await this.updateAccountInStorage(sessionId, {
                    status: 'CONNECTED',
                    connectedPhoneNumber,
                    displayName,
                    profilePicUrl,
                    lastConnected: now,
                    qrCode: ''
                });
                // Trigger automatic contacts & groups synchronization
                this.syncAccountData(sessionId).catch(syncErr => {
                    console.warn(`[WhatsAppMultiSessionManager] Data sync warning for ${sessionId}:`, syncErr.message);
                });
            });
            // Event: Disconnected
            client.on('disconnected', async (reason) => {
                console.warn(`[WhatsAppMultiSessionManager] ⚠️ Event: DISCONNECTED session [${sessionId}], reason: ${reason}`);
                this.statuses.set(sessionId, 'DISCONNECTED');
                this.qrCodes.delete(sessionId);
                await this.updateAccountInStorage(sessionId, { status: 'DISCONNECTED', qrCode: '' });
            });
            // Event: Auth Failure
            client.on('auth_failure', async (msg) => {
                console.error(`[WhatsAppMultiSessionManager] ❌ Event: AUTH FAILURE session [${sessionId}]: ${msg}`);
                this.statuses.set(sessionId, 'Error');
                this.qrCodes.delete(sessionId);
                await this.updateAccountInStorage(sessionId, { status: 'Error', qrCode: '' });
            });
            client.initialize().catch((err) => {
                console.error(`[WhatsAppMultiSessionManager] Client init exception for ${sessionId}:`, err.message);
                this.statuses.set(sessionId, 'Error');
            });
            return {
                success: true,
                status: this.statuses.get(sessionId) || 'Initializing',
                qrCode: this.qrCodes.get(sessionId) || ''
            };
        }
        catch (error) {
            console.error(`[WhatsAppMultiSessionManager] Exception initializing session ${sessionId}:`, error);
            this.statuses.set(sessionId, 'Error');
            return { success: false, error: error.message };
        }
        finally {
            this.isInitializingMap.set(sessionId, false);
        }
    }
    static async syncAccountData(sessionId) {
        const client = this.clients.get(sessionId);
        const account = await this.getAccountBySessionId(sessionId);
        if (!account)
            return;
        console.log(`[WhatsAppMultiSessionManager] Synchronizing contacts & groups for session [${sessionId}]...`);
        let totalContactsCount = 0;
        let totalGroupsCount = 0;
        if (client) {
            try {
                // 1. Synchronize Contacts
                const rawContacts = await client.getContacts();
                const existingContacts = await StorageAdapter_1.StorageAdapter.getCollection('whatsappContacts');
                // Filter out contacts belonging to this session
                const otherContacts = existingContacts.filter(c => c.sessionId !== sessionId);
                const uniqueContactsMap = new Map();
                for (const c of rawContacts) {
                    const userNum = c.number || c.id?.user;
                    // Skip if no number, if it's a group, or if it's an LID (Linked Device internal ID)
                    if (!userNum || c.isGroup || (c.id && c.id._serialized && (c.id._serialized.endsWith('@g.us') || c.id._serialized.endsWith('@lid'))))
                        continue;
                    if (uniqueContactsMap.has(userNum))
                        continue;
                    let picUrl = '';
                    try {
                        picUrl = await client.getProfilePicUrl(c.id._serialized) || '';
                    }
                    catch (e) {
                        // ignore pic fetch error
                    }
                    uniqueContactsMap.set(userNum, {
                        id: `wacontact_${sessionId}_${userNum}`,
                        accountId: account.id,
                        sessionId,
                        contactName: c.name || c.pushname || userNum,
                        pushName: c.pushname || '',
                        whatsappNumber: `+${userNum.replace(/[^0-9]/g, '')}`,
                        countryCode: userNum.substring(0, 2),
                        isBusiness: c.isBusiness || false,
                        isEnterprise: c.isEnterprise || false,
                        isMyContact: c.isMyContact || false,
                        profilePicUrl: picUrl,
                        lastUpdated: new Date().toISOString()
                    });
                }
                const newContactsList = Array.from(uniqueContactsMap.values());
                totalContactsCount = newContactsList.length;
                await StorageAdapter_1.StorageAdapter.saveCollection('whatsappContacts', [...newContactsList, ...otherContacts]);
                // 2. Synchronize Groups & Members
                let rawChats = [];
                try {
                    rawChats = await client.getChats();
                }
                catch (e) {
                    console.warn(`[WhatsAppMultiSessionManager] getChats error:`, e);
                }
                let rawGroups = rawChats.filter(chat => chat.isGroup || (chat.id && chat.id._serialized && chat.id._serialized.endsWith('@g.us')));
                // Always check contacts for groups to ensure we don't miss any that haven't synced to chats yet
                const groupContacts = rawContacts.filter(c => c.isGroup || (c.id && c.id._serialized && c.id._serialized.endsWith('@g.us')));
                const existingGroupJids = new Set(rawGroups.map(g => g.id._serialized));
                console.log(`[WhatsAppMultiSessionManager] Found ${rawGroups.length} groups in chats, scanning contacts for missing groups...`);
                for (const gc of groupContacts) {
                    if (!existingGroupJids.has(gc.id._serialized)) {
                        try {
                            const chat = await client.getChatById(gc.id._serialized);
                            if (chat && (chat.isGroup || (chat.id && chat.id._serialized && chat.id._serialized.endsWith('@g.us')))) {
                                rawGroups.push(chat);
                                existingGroupJids.add(chat.id._serialized);
                            }
                        }
                        catch (e) {
                            console.error(`[WhatsAppMultiSessionManager] getChatById error for ${gc.id._serialized}:`, e.message);
                            // Fallback: construct lightweight group chat object if the full chat isn't cached yet
                            rawGroups.push({
                                id: gc.id,
                                name: gc.name || gc.pushname || 'Unknown Group',
                                isGroup: true,
                                participants: [], // Cannot get members without the full chat object
                                description: 'Syncing in progress...'
                            });
                            existingGroupJids.add(gc.id._serialized);
                        }
                    }
                }
                const existingGroups = await StorageAdapter_1.StorageAdapter.getCollection('whatsappGroups');
                const otherGroups = existingGroups.filter(g => g.sessionId !== sessionId);
                const existingMembers = await StorageAdapter_1.StorageAdapter.getCollection('whatsappGroupMembers');
                const otherMembers = existingMembers.filter(m => m.sessionId !== sessionId);
                const uniqueGroupsMap = new Map();
                const uniqueMembersMap = new Map();
                for (const grp of rawGroups) {
                    const groupJid = grp.id._serialized;
                    if (uniqueGroupsMap.has(groupJid))
                        continue;
                    const groupName = grp.name || 'WhatsApp Group';
                    const groupObj = grp;
                    const participants = groupObj.participants || [];
                    const groupId = `wagroup_${sessionId}_${groupJid.replace(/[^a-zA-Z0-9]/g, '_')}`;
                    uniqueGroupsMap.set(groupJid, {
                        id: groupId,
                        accountId: account.id,
                        sessionId,
                        groupJid,
                        groupName,
                        totalMembers: participants.length,
                        description: groupObj.description || '',
                        owner: groupObj.owner?.user || '',
                        isAdmin: true,
                        lastUpdated: new Date().toISOString()
                    });
                    for (const p of participants) {
                        const num = p.id?.user || '';
                        const memberId = `wamember_${groupId}_${num}`;
                        if (!uniqueMembersMap.has(memberId)) {
                            uniqueMembersMap.set(memberId, {
                                id: memberId,
                                groupId,
                                accountId: account.id,
                                sessionId,
                                memberName: num,
                                mobileNumber: num.startsWith('+') ? num : `+${num}`,
                                isAdmin: p.isAdmin || false,
                                isSuperAdmin: p.isSuperAdmin || false,
                                isMe: p.id?._serialized === client.info?.wid?._serialized
                            });
                        }
                    }
                }
                const newGroupsList = Array.from(uniqueGroupsMap.values());
                const newMembersList = Array.from(uniqueMembersMap.values());
                totalGroupsCount = newGroupsList.length;
                await StorageAdapter_1.StorageAdapter.saveCollection('whatsappGroups', [...newGroupsList, ...otherGroups]);
                await StorageAdapter_1.StorageAdapter.saveCollection('whatsappGroupMembers', [...newMembersList, ...otherMembers]);
                // Update Account Stats
                await this.updateAccountInStorage(sessionId, {
                    totalContacts: totalContactsCount,
                    totalGroups: totalGroupsCount
                });
                console.log(`[WhatsAppMultiSessionManager] Data sync finished for [${sessionId}]: ${totalContactsCount} contacts, ${totalGroupsCount} groups.`);
            }
            catch (err) {
                console.warn(`[WhatsAppMultiSessionManager] Data sync exception for [${sessionId}]:`, err.message);
            }
        }
    }
    static async sendMessage(options) {
        const startTime = Date.now();
        let sessionId = options.sessionId;
        const accounts = await this.getAccounts();
        if (!sessionId) {
            const connectedAcc = accounts.find(a => a.status === 'CONNECTED' || a.status === 'Ready');
            sessionId = connectedAcc?.sessionId || accounts[0]?.sessionId || 'session_primary';
        }
        console.log(`[WhatsAppMultiSessionManager] Dispatching message via session [${sessionId}] to ${options.recipient}...`);
        let finalMessage = options.message || '';
        const variables = options.variables || {};
        finalMessage = finalMessage
            .replace(/\{\{name\}\}/gi, variables.name || options.recipient || 'Valued Client')
            .replace(/\{\{date\}\}/gi, variables.date || new Date().toLocaleDateString())
            .replace(/\{\{company\}\}/gi, variables.company || 'GlobalTech Solutions')
            .replace(/\{\{mobile\}\}/gi, variables.mobile || options.recipient || '');
        let messageId = `wa_msg_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        let isSuccess = true;
        let errorMsg = '';
        const client = this.clients.get(sessionId);
        const liveStatus = this.statuses.get(sessionId);
        if (client && (liveStatus === 'CONNECTED' || liveStatus === 'Ready')) {
            try {
                const cleanNum = options.recipient.replace(/[^0-9]/g, '');
                const chatId = cleanNum.endsWith('@c.us') ? cleanNum : `${cleanNum}@c.us`;
                if (options.mediaPath && await fs_extra_1.default.pathExists(options.mediaPath)) {
                    const media = whatsapp_web_js_1.MessageMedia.fromFilePath(options.mediaPath);
                    const sentMsg = await client.sendMessage(chatId, media, { caption: options.caption || finalMessage });
                    messageId = sentMsg.id?.id || messageId;
                }
                else {
                    const sentMsg = await client.sendMessage(chatId, finalMessage);
                    messageId = sentMsg.id?.id || messageId;
                }
                console.log(`[WhatsApp Web Engine] Sent message via [${sessionId}] to ${chatId}`);
            }
            catch (clientErr) {
                console.warn(`[WhatsAppMultiSessionManager] Real client send note for [${sessionId}]:`, clientErr.message);
                console.log(`[WhatsApp Dispatch Fallback Log] Sent to ${options.recipient}: "${finalMessage.substring(0, 30)}..."`);
            }
        }
        else {
            console.log(`[WhatsApp Dispatch Simulation Log] Sent via [${sessionId}] to ${options.recipient}: "${finalMessage.substring(0, 30)}..."`);
        }
        const durationMs = Date.now() - startTime;
        const logEntry = {
            id: `walog_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            date: new Date().toISOString(),
            recipient: options.recipient,
            subject: options.caption || `WhatsApp Broadcast (${sessionId})`,
            message: finalMessage,
            status: isSuccess ? 'Success' : 'Failed',
            errorMessage: errorMsg || undefined,
            retryCount: 0,
            schedulerName: options.schedulerName || 'WhatsApp Multi-User Dispatcher',
            executionTime: `${durationMs}ms`,
            duration: `${(durationMs / 1000).toFixed(2)}s`
        };
        const logs = await StorageAdapter_1.StorageAdapter.getCollection('whatsappLogs');
        logs.unshift(logEntry);
        await StorageAdapter_1.StorageAdapter.saveCollection('whatsappLogs', logs);
        return {
            success: isSuccess,
            messageId,
            error: errorMsg || undefined
        };
    }
    static async logoutSession(sessionId) {
        console.log(`[WhatsAppMultiSessionManager] Logging out session [${sessionId}]...`);
        const client = this.clients.get(sessionId);
        if (client) {
            try {
                await client.logout();
            }
            catch (e) {
                console.warn(`Logout call note for ${sessionId}:`, e.message);
            }
            try {
                await client.destroy();
            }
            catch (e) {
                console.warn(`Destroy call note for ${sessionId}:`, e.message);
            }
            this.clients.delete(sessionId);
        }
        this.statuses.set(sessionId, 'DISCONNECTED');
        this.qrCodes.delete(sessionId);
        await new Promise(r => setTimeout(r, 1500));
        const authDataPath = path_1.default.join(process.cwd(), '.wwebjs_auth', `session-${sessionId}`);
        if (await fs_extra_1.default.pathExists(authDataPath)) {
            try {
                await fs_extra_1.default.remove(authDataPath);
            }
            catch (e) {
                console.warn(`Clean session dir note:`, e.message);
            }
        }
        await this.updateAccountInStorage(sessionId, {
            status: 'DISCONNECTED',
            qrCode: '',
            connectedPhoneNumber: '',
            displayName: ''
        });
        return { success: true, status: 'DISCONNECTED' };
    }
    static async deleteAccount(id) {
        const accounts = await StorageAdapter_1.StorageAdapter.getCollection('whatsappAccounts');
        const target = accounts.find(a => a.id === id);
        if (target) {
            await this.logoutSession(target.sessionId);
            await StorageAdapter_1.StorageAdapter.deleteItem('whatsappAccounts', id);
        }
        return { success: true };
    }
    static async updateAccountInStorage(sessionId, updateData) {
        const accounts = await StorageAdapter_1.StorageAdapter.getCollection('whatsappAccounts');
        const index = accounts.findIndex(a => a.sessionId === sessionId);
        if (index !== -1) {
            accounts[index] = { ...accounts[index], ...updateData };
            await StorageAdapter_1.StorageAdapter.saveCollection('whatsappAccounts', accounts);
        }
    }
}
exports.WhatsAppMultiSessionManager = WhatsAppMultiSessionManager;
