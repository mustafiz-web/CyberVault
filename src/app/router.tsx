import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthPage } from '@/features/auth/AuthPage';
import { VaultLockPage } from '@/features/vault-lock/VaultLockPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { PasswordsPage } from '@/features/passwords/PasswordsPage';
import { FavoritesPage } from '@/features/favorites/FavoritesPage';
import { LinkedMapPage } from '@/features/linked-map/LinkedMapPage';
import { GeneratorPage } from '@/features/generator/GeneratorPage';
import { ActivityPage } from '@/features/activity/ActivityPage';
import { BackupPage } from '@/features/backup/BackupPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { AuthGuard } from './guards/AuthGuard';
import { VaultGuard } from './guards/VaultGuard';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route
          path="/unlock"
          element={
            <AuthGuard>
              <VaultLockPage />
            </AuthGuard>
          }
        />
        <Route
          element={
            <AuthGuard>
              <VaultGuard>
                <AppLayout />
              </VaultGuard>
            </AuthGuard>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/passwords" element={<PasswordsPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/linked" element={<LinkedMapPage />} />
          <Route path="/generator" element={<GeneratorPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/backup" element={<BackupPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
