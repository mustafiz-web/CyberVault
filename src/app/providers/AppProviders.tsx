import type { ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { AuthProvider } from '@/state/AuthContext';
import { ThemeProvider } from '@/state/ThemeContext';
import { VaultProvider } from '@/state/VaultContext';
import { ToastProvider } from '@/components/feedback/ToastContext';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <VaultProvider>{children}</VaultProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
