"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const routes_1 = __importDefault(require("./routes"));
const SchedulerEngine_1 = require("./scheduler/SchedulerEngine");
const WhatsAppMultiSessionManager_1 = require("./services/WhatsAppMultiSessionManager");
dotenv_1.default.config();
// Process Level Protection for Windows File Handles
process.on('uncaughtException', (err) => {
    console.warn('[Process Warning] Uncaught Exception:', err.message);
});
process.on('unhandledRejection', (reason) => {
    console.warn('[Process Warning] Unhandled Rejection:', reason?.message || reason);
});
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Security & Standard Middleware
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: false // Allow static uploaded asset fetching from frontend
}));
app.use((0, cors_1.default)({
    origin: '*',
    credentials: true
}));
app.use(express_1.default.json({ limit: '50mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '50mb' }));
// Static file uploads directory
const uploadsPath = path_1.default.join(__dirname, '../uploads');
app.use('/uploads', express_1.default.static(uploadsPath));
// API Router
app.use('/api', routes_1.default);
// Health check endpoint
app.get('/health', (_req, res) => {
    res.json({ status: 'UP', service: 'Email & WhatsApp Scheduler Engine', timestamp: new Date() });
});
// Start Scheduler Engine & Server
app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`=======================================================`);
    console.log(`  🚀 Scheduler Server running on http://127.0.0.1:${PORT}`);
    console.log(`  📁 Storage Engine: Dual Mode (JSON & Database)`);
    console.log(`=======================================================`);
    SchedulerEngine_1.SchedulerEngine.initialize();
    WhatsAppMultiSessionManager_1.WhatsAppMultiSessionManager.initializeAllSessions();
});
