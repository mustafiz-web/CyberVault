import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useVault } from '@/hooks/useVault';

export function VaultGuard({ children }: { children: ReactNode }) {
  const { vaultLocked } = useVault();

  if (vaultLocked) {
    return <Navigate to="/unlock" replace />;
  }

  return <>{children}</>;
}
