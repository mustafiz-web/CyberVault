export interface MasterKeyDocument {
  salt: string;
  masterHash: string;
  updatedAt: number;
}

export interface VaultDocument {
  vault: string;
  updatedAt: number;
  userEmail: string;
  deviceFP: string;
}
