"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_1 = require("../controllers/authController");
const contactController_1 = require("../controllers/contactController");
const templateController_1 = require("../controllers/templateController");
const emailSchedulerController_1 = require("../controllers/emailSchedulerController");
const whatsappSchedulerController_1 = require("../controllers/whatsappSchedulerController");
const configController_1 = require("../controllers/configController");
const logController_1 = require("../controllers/logController");
const dashboardController_1 = require("../controllers/dashboardController");
const auth_1 = require("../middleware/auth");
const upload_1 = require("../middleware/upload");
const router = (0, express_1.Router)();
// Authentication Routes
router.post('/login', authController_1.AuthController.login);
router.post('/logout', authController_1.AuthController.logout);
router.get('/me', auth_1.authenticateJWT, authController_1.AuthController.getProfile);
router.put('/me', auth_1.authenticateJWT, authController_1.AuthController.updateProfile);
// Dashboard Route
router.get('/dashboard/stats', auth_1.authenticateJWT, dashboardController_1.DashboardController.getStats);
// Configuration Routes
router.get('/configuration', auth_1.authenticateJWT, configController_1.ConfigController.getConfiguration);
router.post('/configuration', auth_1.authenticateJWT, configController_1.ConfigController.updateConfiguration);
router.put('/configuration', auth_1.authenticateJWT, configController_1.ConfigController.updateConfiguration);
router.post('/configuration/database', auth_1.authenticateJWT, configController_1.ConfigController.updateDatabaseConfig);
router.post('/configuration/test-db', auth_1.authenticateJWT, configController_1.ConfigController.testDatabaseConnection);
router.post('/configuration/test-email', auth_1.authenticateJWT, configController_1.ConfigController.testEmailConnection);
const WhatsAppAccountsController_1 = require("../controllers/WhatsAppAccountsController");
// Multi-User WhatsApp Enterprise Account Routes
router.get('/whatsapp/accounts', auth_1.authenticateJWT, WhatsAppAccountsController_1.WhatsAppAccountsController.getAccounts);
router.post('/whatsapp/accounts', auth_1.authenticateJWT, WhatsAppAccountsController_1.WhatsAppAccountsController.createAccount);
router.put('/whatsapp/accounts/:id', auth_1.authenticateJWT, WhatsAppAccountsController_1.WhatsAppAccountsController.updateAccount);
router.delete('/whatsapp/accounts/:id', auth_1.authenticateJWT, WhatsAppAccountsController_1.WhatsAppAccountsController.deleteAccount);
router.post('/whatsapp/connect/:sessionId', auth_1.authenticateJWT, WhatsAppAccountsController_1.WhatsAppAccountsController.connectSession);
router.post('/whatsapp/disconnect/:sessionId', auth_1.authenticateJWT, WhatsAppAccountsController_1.WhatsAppAccountsController.disconnectSession);
router.post('/whatsapp/reconnect/:sessionId', auth_1.authenticateJWT, WhatsAppAccountsController_1.WhatsAppAccountsController.reconnectSession);
router.get('/whatsapp/status/:sessionId', auth_1.authenticateJWT, WhatsAppAccountsController_1.WhatsAppAccountsController.getStatusBySession);
router.get('/whatsapp/profile/:sessionId', auth_1.authenticateJWT, WhatsAppAccountsController_1.WhatsAppAccountsController.getProfileBySession);
router.get('/whatsapp/contacts/:sessionId', auth_1.authenticateJWT, WhatsAppAccountsController_1.WhatsAppAccountsController.getContactsBySession);
router.get('/whatsapp/groups/:sessionId', auth_1.authenticateJWT, WhatsAppAccountsController_1.WhatsAppAccountsController.getGroupsBySession);
router.get('/whatsapp/groups/:sessionId/:groupId/members', auth_1.authenticateJWT, WhatsAppAccountsController_1.WhatsAppAccountsController.getGroupMembers);
router.post('/whatsapp/sync/:sessionId', auth_1.authenticateJWT, WhatsAppAccountsController_1.WhatsAppAccountsController.syncSessionData);
router.get('/whatsapp/dashboard', auth_1.authenticateJWT, WhatsAppAccountsController_1.WhatsAppAccountsController.getDashboardStats);
// WhatsApp Web & Business API Config Routes
router.get('/whatsapp/status', auth_1.authenticateJWT, configController_1.ConfigController.getWhatsAppStatus);
router.get('/whatsapp/session', auth_1.authenticateJWT, configController_1.ConfigController.getWhatsAppSession);
router.get('/whatsapp/qr', auth_1.authenticateJWT, configController_1.ConfigController.generateWhatsAppQR);
router.post('/whatsapp/qr', auth_1.authenticateJWT, configController_1.ConfigController.generateWhatsAppQR);
router.post('/whatsapp/connect', auth_1.authenticateJWT, configController_1.ConfigController.connectWhatsApp);
router.post('/whatsapp/disconnect', auth_1.authenticateJWT, configController_1.ConfigController.disconnectWhatsApp);
router.post('/whatsapp/reconnect', auth_1.authenticateJWT, configController_1.ConfigController.reconnectWhatsApp);
router.post('/whatsapp/logout', auth_1.authenticateJWT, configController_1.ConfigController.logoutWhatsApp);
router.post('/whatsapp/test-business-api', auth_1.authenticateJWT, configController_1.ConfigController.testWhatsAppBusinessApi);
// WhatsApp Direct Send & Schedule REST Routes
router.post('/whatsapp/send', auth_1.authenticateJWT, whatsappSchedulerController_1.WhatsAppSchedulerController.sendNow);
router.get('/whatsapp/schedule', auth_1.authenticateJWT, whatsappSchedulerController_1.WhatsAppSchedulerController.getAll);
router.post('/whatsapp/schedule', auth_1.authenticateJWT, whatsappSchedulerController_1.WhatsAppSchedulerController.create);
router.put('/whatsapp/schedule/:id', auth_1.authenticateJWT, whatsappSchedulerController_1.WhatsAppSchedulerController.update);
router.delete('/whatsapp/schedule/:id', auth_1.authenticateJWT, whatsappSchedulerController_1.WhatsAppSchedulerController.delete);
// WhatsApp Schedulers (Alias for compatibility)
router.get('/whatsapp-schedulers', auth_1.authenticateJWT, whatsappSchedulerController_1.WhatsAppSchedulerController.getAll);
router.post('/whatsapp-schedulers', auth_1.authenticateJWT, whatsappSchedulerController_1.WhatsAppSchedulerController.create);
router.put('/whatsapp-schedulers/:id', auth_1.authenticateJWT, whatsappSchedulerController_1.WhatsAppSchedulerController.update);
router.delete('/whatsapp-schedulers/:id', auth_1.authenticateJWT, whatsappSchedulerController_1.WhatsAppSchedulerController.delete);
router.post('/whatsapp-schedulers/:id/quick-send', auth_1.authenticateJWT, whatsappSchedulerController_1.WhatsAppSchedulerController.quickSend);
router.post('/whatsapp-schedulers/:id/status', auth_1.authenticateJWT, whatsappSchedulerController_1.WhatsAppSchedulerController.toggleStatus);
// WhatsApp Logs Route
router.get('/whatsapp/logs', auth_1.authenticateJWT, (req, res) => logController_1.LogController.getLogs(req, res));
// WhatsApp Templates REST Routes
router.get('/whatsapp/templates', auth_1.authenticateJWT, templateController_1.TemplateController.getTemplates);
router.post('/whatsapp/templates', auth_1.authenticateJWT, templateController_1.TemplateController.createTemplate);
router.put('/whatsapp/templates/:id', auth_1.authenticateJWT, templateController_1.TemplateController.updateTemplate);
router.delete('/whatsapp/templates/:id', auth_1.authenticateJWT, templateController_1.TemplateController.deleteTemplate);
// Contact Routes
router.get('/contacts', auth_1.authenticateJWT, contactController_1.ContactController.getAll);
router.post('/contacts', auth_1.authenticateJWT, contactController_1.ContactController.create);
router.put('/contacts/:id', auth_1.authenticateJWT, contactController_1.ContactController.update);
router.delete('/contacts/:id', auth_1.authenticateJWT, contactController_1.ContactController.delete);
router.post('/contacts/bulk-delete', auth_1.authenticateJWT, contactController_1.ContactController.bulkDelete);
router.post('/contacts/import', auth_1.authenticateJWT, upload_1.upload.single('file'), contactController_1.ContactController.importFile);
// Template Routes
router.get('/templates', auth_1.authenticateJWT, templateController_1.TemplateController.getTemplates);
router.post('/templates', auth_1.authenticateJWT, templateController_1.TemplateController.createTemplate);
router.put('/templates/:id', auth_1.authenticateJWT, templateController_1.TemplateController.updateTemplate);
router.delete('/templates/:id', auth_1.authenticateJWT, templateController_1.TemplateController.deleteTemplate);
router.post('/templates/:id/duplicate', auth_1.authenticateJWT, templateController_1.TemplateController.duplicateTemplate);
// Email Scheduler Routes
router.get('/email-schedulers', auth_1.authenticateJWT, emailSchedulerController_1.EmailSchedulerController.getAll);
router.post('/email-schedulers', auth_1.authenticateJWT, emailSchedulerController_1.EmailSchedulerController.create);
router.put('/email-schedulers/:id', auth_1.authenticateJWT, emailSchedulerController_1.EmailSchedulerController.update);
router.delete('/email-schedulers/:id', auth_1.authenticateJWT, emailSchedulerController_1.EmailSchedulerController.delete);
router.post('/email-schedulers/:id/quick-send', auth_1.authenticateJWT, emailSchedulerController_1.EmailSchedulerController.quickSend);
router.post('/email-schedulers/:id/status', auth_1.authenticateJWT, emailSchedulerController_1.EmailSchedulerController.toggleStatus);
// Log Routes
router.get('/logs/:type', auth_1.authenticateJWT, logController_1.LogController.getLogs);
router.delete('/logs/:id', auth_1.authenticateJWT, logController_1.LogController.deleteLog);
router.delete('/logs', auth_1.authenticateJWT, logController_1.LogController.clearAllLogs);
exports.default = router;
