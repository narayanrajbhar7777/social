export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  theme?: string;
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

export interface Template {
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
  scheduleType: string;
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

export interface WhatsAppScheduler {
  id: string;
  title?: string;
  recipient: string;
  templateId?: string;
  message: string;
  mediaUrl?: string;
  mediaType?: 'none' | 'image' | 'video' | 'pdf' | 'excel' | 'word' | 'audio';
  caption?: string;
  scheduleType: string;
  cronExpression?: string;
  status: 'Pending' | 'Running' | 'Completed' | 'Failed' | 'Paused' | 'Cancelled';
  createdAt: string;
}

export interface ExecutionLog {
  id: string;
  date: string;
  recipient: string;
  subject?: string;
  message: string;
  status: 'Success' | 'Failed';
  errorMessage?: string;
  retryCount: number;
  schedulerName: string;
  executionTime: string;
  type?: 'Email' | 'SMS' | 'WhatsApp';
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
    status: 'CONNECTED' | 'DISCONNECTED' | 'AUTHENTICATING' | 'PAIRING';
    phoneNumber: string;
    qrCode?: string;
    lastConnected?: string | null;
  };
  database?: DatabaseConfiguration;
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
