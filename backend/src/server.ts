import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import apiRouter from './routes';
import { SchedulerEngine } from './scheduler/SchedulerEngine';
import { WhatsAppService } from './services/WhatsAppService';
import { WhatsAppMultiSessionManager } from './services/WhatsAppMultiSessionManager';

dotenv.config();

// Process Level Protection for Windows File Handles
process.on('uncaughtException', (err) => {
  console.warn('[Process Warning] Uncaught Exception:', err.message);
});

process.on('unhandledRejection', (reason: any) => {
  console.warn('[Process Warning] Unhandled Rejection:', reason?.message || reason);
});

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Standard Middleware
app.use(helmet({
  crossOriginResourcePolicy: false // Allow static uploaded asset fetching from frontend
}));
app.use(cors({
  origin: '*',
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static file uploads directory
const uploadsPath = path.join(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsPath));

// API Router
app.use('/api', apiRouter);

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'UP', service: 'Email & WhatsApp Scheduler Engine', timestamp: new Date() });
});

// Serve frontend static files
const frontendPath = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendPath));

// Fallback to React Router for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Start Scheduler Engine & Server
app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`=======================================================`);
  console.log(`  🚀 Scheduler Server running on http://127.0.0.1:${PORT}`);
  console.log(`  📁 Storage Engine: Dual Mode (JSON & Database)`);
  console.log(`=======================================================`);
  SchedulerEngine.initialize();
  WhatsAppMultiSessionManager.initializeAllSessions();
});
