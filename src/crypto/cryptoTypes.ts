export interface StrengthResult {
  score: number;
  label: string;
  color: string;
  pct: number;
}

export interface EncryptionPayload {
  version: string;
  encrypted: boolean;
  algo: string;
  kdf: string;
  exportSalt: string;
  vault: string;
  exportedAt: string;
  user?: string;
}
