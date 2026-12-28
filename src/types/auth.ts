export interface User {
  uid: string;
  email: string;
}

export type AuthTab = 'login' | 'register';

export interface AuthenticationState {
  user: User | null;
  loading: boolean;
  error: string | null;
}
