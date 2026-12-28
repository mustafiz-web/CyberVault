export type PasswordCategory =
  | 'Social'
  | 'Email'
  | 'Banking'
  | 'Shopping'
  | 'Work'
  | 'Gaming'
  | 'Other';

export interface PasswordEntry {
  id: string;
  name: string;
  email: string;
  _pwd: string;
  url: string;
  notes: string;
  category: PasswordCategory;
  favorite: boolean;
  linked: string[];
  createdAt: number;
  updatedAt: number;
  breached?: boolean;
}

export type PasswordSortOption = 'date-desc' | 'date-asc' | 'name-asc' | 'strength-desc';
