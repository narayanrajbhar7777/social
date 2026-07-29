import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { ContactController } from '../controllers/contactController';
import { TemplateController } from '../controllers/templateController';
import { EmailSchedulerController } from '../controllers/emailSchedulerController';
import { WhatsAppSchedulerController } from '../controllers/whatsappSchedulerController';
import { ConfigController } from '../controllers/configController';
import { LogController } from '../controllers/logController';
import { DashboardController } from '../controllers/dashboardController';
import { authenticateJWT } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

// Authentication Routes
router.post('/login', AuthController.login);
router.post('/logout', AuthController.logout);
router.get('/me', authenticateJWT, AuthController.getProfile);
router.put('/me', authenticateJWT, AuthController.updateProfile);

// Dashboard Route
router.get('/dashboard/stats', authenticateJWT, DashboardController.getStats);

// Configuration Routes
router.get('/configuration', authenticateJWT, ConfigController.getConfiguration);
router.post('/configuration', authenticateJWT, ConfigController.updateConfiguration);
router.put('/configuration', authenticateJWT, ConfigController.updateConfiguration);
router.post('/configuration/database', authenticateJWT, ConfigController.updateDatabaseConfig);
router.post('/configuration/test-db', authenticateJWT, ConfigController.testDatabaseConnection);
router.post('/configuration/test-email', authenticateJWT, ConfigController.testEmailConnection);

import { WhatsAppAccountsController } from '../controllers/WhatsAppAccountsController';

// Multi-User WhatsApp Enterprise Account Routes
router.get('/whatsapp/accounts', authenticateJWT, WhatsAppAccountsController.getAccounts);
router.post('/whatsapp/accounts', authenticateJWT, WhatsAppAccountsController.createAccount);
router.put('/whatsapp/accounts/:id', authenticateJWT, WhatsAppAccountsController.updateAccount);
router.delete('/whatsapp/accounts/:id', authenticateJWT, WhatsAppAccountsController.deleteAccount);

router.post('/whatsapp/connect/:sessionId', authenticateJWT, WhatsAppAccountsController.connectSession);
router.post('/whatsapp/disconnect/:sessionId', authenticateJWT, WhatsAppAccountsController.disconnectSession);
router.post('/whatsapp/reconnect/:sessionId', authenticateJWT, WhatsAppAccountsController.reconnectSession);
router.get('/whatsapp/status/:sessionId', authenticateJWT, WhatsAppAccountsController.getStatusBySession);
router.get('/whatsapp/profile/:sessionId', authenticateJWT, WhatsAppAccountsController.getProfileBySession);
router.get('/whatsapp/contacts/:sessionId', authenticateJWT, WhatsAppAccountsController.getContactsBySession);
router.get('/whatsapp/groups/:sessionId', authenticateJWT, WhatsAppAccountsController.getGroupsBySession);
router.get('/whatsapp/groups/:sessionId/:groupId/members', authenticateJWT, WhatsAppAccountsController.getGroupMembers);
router.post('/whatsapp/sync/:sessionId', authenticateJWT, WhatsAppAccountsController.syncSessionData);
router.get('/whatsapp/dashboard', authenticateJWT, WhatsAppAccountsController.getDashboardStats);

// WhatsApp Web & Business API Config Routes
router.get('/whatsapp/status', authenticateJWT, ConfigController.getWhatsAppStatus);
router.get('/whatsapp/session', authenticateJWT, ConfigController.getWhatsAppSession);
router.get('/whatsapp/qr', authenticateJWT, ConfigController.generateWhatsAppQR);
router.post('/whatsapp/qr', authenticateJWT, ConfigController.generateWhatsAppQR);
router.post('/whatsapp/connect', authenticateJWT, ConfigController.connectWhatsApp);
router.post('/whatsapp/disconnect', authenticateJWT, ConfigController.disconnectWhatsApp);
router.post('/whatsapp/reconnect', authenticateJWT, ConfigController.reconnectWhatsApp);
router.post('/whatsapp/logout', authenticateJWT, ConfigController.logoutWhatsApp);
router.post('/whatsapp/test-business-api', authenticateJWT, ConfigController.testWhatsAppBusinessApi);

// WhatsApp Direct Send & Schedule REST Routes
router.post('/whatsapp/send', authenticateJWT, WhatsAppSchedulerController.sendNow);
router.get('/whatsapp/schedule', authenticateJWT, WhatsAppSchedulerController.getAll);
router.post('/whatsapp/schedule', authenticateJWT, WhatsAppSchedulerController.create);
router.put('/whatsapp/schedule/:id', authenticateJWT, WhatsAppSchedulerController.update);
router.delete('/whatsapp/schedule/:id', authenticateJWT, WhatsAppSchedulerController.delete);

// WhatsApp Schedulers (Alias for compatibility)
router.get('/whatsapp-schedulers', authenticateJWT, WhatsAppSchedulerController.getAll);
router.post('/whatsapp-schedulers', authenticateJWT, WhatsAppSchedulerController.create);
router.put('/whatsapp-schedulers/:id', authenticateJWT, WhatsAppSchedulerController.update);
router.delete('/whatsapp-schedulers/:id', authenticateJWT, WhatsAppSchedulerController.delete);
router.post('/whatsapp-schedulers/:id/quick-send', authenticateJWT, WhatsAppSchedulerController.quickSend);
router.post('/whatsapp-schedulers/:id/status', authenticateJWT, WhatsAppSchedulerController.toggleStatus);

// WhatsApp Logs Route
router.get('/whatsapp/logs', authenticateJWT, (req, res) => LogController.getLogs(req, res));

// WhatsApp Templates REST Routes
router.get('/whatsapp/templates', authenticateJWT, TemplateController.getTemplates);
router.post('/whatsapp/templates', authenticateJWT, TemplateController.createTemplate);
router.put('/whatsapp/templates/:id', authenticateJWT, TemplateController.updateTemplate);
router.delete('/whatsapp/templates/:id', authenticateJWT, TemplateController.deleteTemplate);

// Contact Routes
router.get('/contacts', authenticateJWT, ContactController.getAll);
router.post('/contacts', authenticateJWT, ContactController.create);
router.put('/contacts/:id', authenticateJWT, ContactController.update);
router.delete('/contacts/:id', authenticateJWT, ContactController.delete);
router.post('/contacts/bulk-delete', authenticateJWT, ContactController.bulkDelete);
router.post('/contacts/import', authenticateJWT, upload.single('file'), ContactController.importFile);

// Template Routes
router.get('/templates', authenticateJWT, TemplateController.getTemplates);
router.post('/templates', authenticateJWT, TemplateController.createTemplate);
router.put('/templates/:id', authenticateJWT, TemplateController.updateTemplate);
router.delete('/templates/:id', authenticateJWT, TemplateController.deleteTemplate);
router.post('/templates/:id/duplicate', authenticateJWT, TemplateController.duplicateTemplate);

// Email Scheduler Routes
router.get('/email-schedulers', authenticateJWT, EmailSchedulerController.getAll);
router.post('/email-schedulers', authenticateJWT, EmailSchedulerController.create);
router.put('/email-schedulers/:id', authenticateJWT, EmailSchedulerController.update);
router.delete('/email-schedulers/:id', authenticateJWT, EmailSchedulerController.delete);
router.post('/email-schedulers/:id/quick-send', authenticateJWT, EmailSchedulerController.quickSend);
router.post('/email-schedulers/:id/status', authenticateJWT, EmailSchedulerController.toggleStatus);

// Log Routes
router.get('/logs/:type', authenticateJWT, LogController.getLogs);
router.delete('/logs/:id', authenticateJWT, LogController.deleteLog);
router.delete('/logs', authenticateJWT, LogController.clearAllLogs);

export default router;
