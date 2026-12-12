import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useOutletContext } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { DashboardPage } from '@/pages/DashboardPage';
import { ComponentsPage } from '@/pages/ComponentsPage';
import { BlankPage } from '@/pages/BlankPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { AccountGate } from '@/features/saas/AccountGate';
import type { Session } from '@/features/saas/client';
import { SaasPage } from '@/features/saas/SaasPage';

function PublicLayout() {
  return <main id="main-content" className="grid min-h-dvh place-items-center p-4" tabIndex={-1}><Outlet /></main>;
}

function ProtectedLayout() {
  const session = useOutletContext<Session>();
  return <DashboardLayout><Outlet context={session} /></DashboardLayout>;
}

export default function App() {
  return <BrowserRouter>
    <TooltipProvider>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-background focus:p-3">Skip to content</a>
      <Routes>
        <Route path="/" element={<Navigate to="/signin" replace />} />
        <Route element={<AccountGate key="public" publicEntry />}>
          <Route element={<PublicLayout />}>
            <Route path="/signin" element={<SaasPage mode="login" />} />
          </Route>
        </Route>
        <Route element={<PublicLayout />}>
          <Route path="/signup" element={<SaasPage mode="signup" />} />
          <Route path="/forgot-password" element={<SaasPage mode="forgot" />} />
          <Route path="/reset-password" element={<SaasPage mode="reset" />} />
          <Route path="/join" element={<SaasPage mode="join" />} />
        </Route>
        <Route element={<AccountGate key="protected" />}>
          <Route element={<ProtectedLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/components" element={<ComponentsPage />} />
            <Route path="/blank" element={<BlankPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/workspaces" element={<SaasPage />} />
            <Route path="*" element={<div className="space-y-4 p-6">
              <h2 className="text-2xl font-semibold">Page not found</h2>
              <Button asChild><Link to="/dashboard">Back to dashboard</Link></Button>
            </div>} />
          </Route>
        </Route>
      </Routes>
      <Toaster />
    </TooltipProvider>
  </BrowserRouter>;
}
