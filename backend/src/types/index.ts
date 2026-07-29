export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: string;
  avatar?: string;
  theme?: string;
  createdAt?: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  mobileNumber: string;
  countryCode: string;
  group: string;
  status: 'Active' | 'Inactive';
  remarks?: string;
  createdAt: string;
}

export interface EmailTemplate {
  id: string;
  templateName: string;
  subject: string;
  message: string;
  variables: string[];
  status: 'Active' | 'Inactive';
  createdAt: string;
}

export interface SmsTemplate {
  id: string;
  templateName: string;
  subject?: string;
  message: string;
  variables: string[];
  status: 'Active' | 'Inactive';
  createdAt: string;
}

export interface WhatsAppTemplate {
  id: string;
  templateName: string;
  subject?: string;
  message: string;
  variables: string[];
  status: 'Active' | 'Inactive';
  createdAt: string;
}

export interface EmailScheduler {
  id: string;
  title?: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  message: string;
  attachments?: string[];
  templateId?: string;
  priority?: 'High' | 'Normal' | 'Low';
  scheduleType: string; // Quick Send, Specific Date & Time, Every X Seconds, Every X Minutes, Daily, Weekly, Monthly, Custom Cron
  cronExpression?: string;
  startDate?: string;
  endDate?: string;
  timeZone?: string;
  status: 'Pending' | 'Running' | 'Completed' | 'Failed' | 'Paused' | 'Cancelled';
  retryCount?: number;
  lastRun?: string | null;
  nextRun?: string | null;
  createdAt: string;
}

export interface SmsScheduler {
  id: string;
  title?: string;
  recipient: string;
  templateId?: string;
  message: string;
  scheduleType: string;
  cronExpression?: string;
  status: 'Pending' | 'Running' | 'Completed' | 'Failed' | 'Paused' | 'Cancelled';
  createdAt: string;
}

export interface WhatsAppAccount {
  id: string;
  accountName: string;
  sessionId: string;
  description?: string;
  connectedPhoneNumber?: string;
  displayName?: string;
  profilePicUrl?: string;
  businessName?: string;
  status: 'CONNECTED' | 'DISCONNECTED' | 'PAIRING' | 'Waiting for Scan' | 'Authenticating' | 'Ready' | 'Error';
  qrCode?: string;
  lastConnected?: string | null;
  totalContacts?: number;
  totalGroups?: number;
  createdAt: string;
}

export interface WhatsAppContact {
  id: string;
  accountId: string;
  sessionId: string;
  contactName: string;
  pushName?: string;
  whatsappNumber: string;
  countryCode?: string;
  isBusiness?: boolean;
  isEnterprise?: boolean;
  isMyContact?: boolean;
  profilePicUrl?: string;
  lastUpdated: string;
}

export interface WhatsAppGroup {
  id: string;
  accountId: string;
  sessionId: string;
  groupJid: string;
  groupName: string;
  totalMembers: number;
  description?: string;
  owner?: string;
  isAdmin?: boolean;
  createdDate?: string;
  lastUpdated: string;
}

export interface WhatsAppGroupMember {
  id: string;
  groupId: string;
  accountId: string;
  sessionId: string;
  memberName: string;
  mobileNumber: string;
  isAdmin?: boolean;
  isSuperAdmin?: boolean;
  isMe?: boolean;
  joinedDate?: string;
}

export interface WhatsAppScheduler {
  id: string;
  title?: string;
  sessionId?: string; // Connected WhatsApp account session ID
  accountId?: string;
  sendFrom?: string;
  recipient: string;
  contactGroup?: string;
  templateId?: string;
  message: string;
  mediaUrl?: string;
  mediaPath?: string;
  mediaType?: 'none' | 'image' | 'video' | 'pdf' | 'excel' | 'word' | 'audio' | 'zip';
  caption?: string;
  priority?: 'High' | 'Normal' | 'Low';
  scheduleType: string;
  cronExpression?: string;
  startDate?: string;
  status: 'Pending' | 'Running' | 'Completed' | 'Failed' | 'Paused' | 'Cancelled';
  retryCount?: number;
  maxRetries?: number;
  lastRun?: string | null;
  nextRun?: string | null;
  createdAt: string;
}

export interface ExecutionLog {
  id: string;
  date: string;
  recipient: string;
  subject?: string;
  message: string;
  status: 'Success' | 'Failed' | 'Retrying';
  errorMessage?: string;
  retryCount: number;
  schedulerName: string;
  executionTime: string;
  duration?: string;
}

export interface AppConfiguration {
  storageMode: 'JSON' | 'DATABASE';
  promptedStorageModeOnLogin?: boolean;
  email: {
    smtpHost: string;
    smtpPort: number;
    username: string;
    password?: string;
    senderName: string;
    senderEmail: string;
    useSslTls: boolean;
  };
  sms: {
    providerName: string;
    apiUrl: string;
    apiKey: string;
    senderId: string;
  };
  whatsapp: {
    mode: 'WEB' | 'BUSINESS_API';
    status:
      | 'CONNECTED'
      | 'DISCONNECTED'
      | 'AUTHENTICATING'
      | 'PAIRING'
      | 'CONFIGURED'
      | 'Initializing'
      | 'QR Generated'
      | 'Waiting for Scan'
      | 'Authenticating'
      | 'Ready'
      | 'Reconnecting'
      | 'Authentication Failed'
      | 'Session Expired'
      | 'Error';
    phoneNumber: string;
    sessionData?: any;
    lastConnected?: string | null;
    businessApi?: {
      accessToken: string;
      phoneNumberId: string;
      businessAccountId: string;
      verifyToken: string;
      webhookUrl: string;
    };
  };
}

export interface DatabaseConfiguration {
  dbType: 'PostgreSQL' | 'MySQL' | 'MongoDB';
  host: string;
  port: number;
  databaseName: string;
  username: string;
  password?: string;
  isConnected: boolean;
  lastTested?: string | null;
}
