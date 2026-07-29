import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { MainLayout } from './layouts/MainLayout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Contacts } from './pages/Contacts';
import { Templates } from './pages/Templates';
import { EmailSchedulerPage } from './pages/EmailScheduler';
import { WhatsAppSchedulerPage } from './pages/WhatsAppScheduler';
import { SmsSchedulerPage } from './pages/SmsScheduler';
import { LogsPage } from './pages/Logs';
import { Configuration } from './pages/Configuration';
import { Profile } from './pages/Profile';
import { WhatsAppAccounts } from './pages/WhatsAppAccounts';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-indigo-400 font-sans">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="configuration" element={<Configuration />} />
              <Route path="configuration/:tab" element={<Configuration />} />
              <Route path="contacts" element={<Contacts />} />
              <Route path="templates" element={<Templates />} />
              <Route path="templates/:type" element={<Templates />} />
              <Route path="email-scheduler" element={<EmailSchedulerPage />} />
              <Route path="sms-scheduler" element={<SmsSchedulerPage />} />
              <Route path="whatsapp-scheduler" element={<WhatsAppSchedulerPage />} />
              <Route path="whatsapp-accounts" element={<WhatsAppAccounts />} />
              <Route path="logs" element={<LogsPage />} />
              <Route path="logs/:type" element={<LogsPage />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
