# Email & WhatsApp Scheduler Application

A complete, production-ready full-stack application built with **React**, **TypeScript**, **Tailwind CSS**, **Node.js (Express)**, **Nodemailer**, **whatsapp-web.js**, and **node-cron**.

---

## 🌟 Key Features

1. **Dual Data Storage Engine**:
   - **Mode 1 (JSON Files - Default)**: Stores all data inside `backend/data/*.json`.
   - **Mode 2 (Database Mode)**: Supports PostgreSQL, MySQL, and MongoDB. Prompted upon Admin login or configurable anytime via Configuration > Database.

2. **JWT Authentication & Bcrypt Hashing**:
   - Default Admin Credentials:
     - **Email**: `admin01.globaltech@gmail.com`
     - **Password**: `1234`

3. **Dashboard Analytics**:
   - Total Contacts, Email Templates, WhatsApp Templates, Email Schedulers, WhatsApp Schedulers, Emails Sent Today, WhatsApp Sent Today, Failed Messages.
   - Live feed of Recent Scheduled Jobs, Recent Audit Logs, and Upcoming Queue.

4. **Contact Management**:
   - Full CRUD, Group tags, Search, Column sorting, Bulk selection & delete.
   - Bulk CSV & Excel (.xlsx) Import & Export.

5. **Template Engine**:
   - Email, SMS, and WhatsApp tabbed template editor.
   - Dynamic placeholders like `{Name}`, `{Email}`, `{Mobile}`.
   - Duplicate template and live preview.

6. **Email & WhatsApp Schedulers (`node-cron`)**:
   - Quick Send, Specific Date & Time, Every X Seconds/Minutes/Hours, Daily, Weekly, Monthly, Custom Cron expressions.
   - Pause, Resume, Retry, and Cancel controls.
   - WhatsApp media attachments support: Image, Video, PDF, Excel, Word, Audio, Caption.

7. **Multi-Theme Engine**:
   - Preset themes: Dark Slate, Light Modern, Ocean Sapphire, Emerald Mint, Sunset Purple.
   - Persistent theme selection synced across localStorage and profile preferences.

---

## 🚀 Quick Start Instructions

### 1. Install Backend & Frontend Dependencies

Open terminal in workspace root (`d:\deployed-application\socail`):

```bash
# Install backend packages
cd backend
npm install

# Install frontend packages
cd ../frontend
npm install
```

### 2. Run Backend Server

```bash
cd backend
npm run dev
```

The Express server will launch on `http://localhost:5000` and initialize the node-cron scheduler engine.

### 3. Run Frontend App

In a new terminal window:

```bash
cd frontend
npm run dev
```

Open your browser at `http://localhost:3000`. Log in with:
- **Email**: `admin01.globaltech@gmail.com`
- **Password**: `1234`
