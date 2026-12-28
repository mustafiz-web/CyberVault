import type { PasswordEntry } from './password';
import type { UserSettings } from './settings';

export type ActivityType = 'vault' | 'add' | 'edit' | 'delete' | 'copy' | 'security';

export interface ActivityLogEntry {
  type: ActivityType;
  text: string;
  time: string;
}

export interface VaultData {
  passwords: PasswordEntry[];
  activityLog: ActivityLogEntry[];
  settings: UserSettings;
}
