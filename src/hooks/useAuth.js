import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';

/**
 * Custom hook to access the current authentication state and actions.
 *
 * @returns {{
 *   user: object|null,
 *   session: object|null,
 *   loading: boolean,
 *   isConfigured: boolean,
 *   isAuthenticated: boolean,
 *   signUp: (email: string, pass: string) => Promise<{ success: boolean, error?: string }>,
 *   signIn: (email: string, pass: string) => Promise<{ success: boolean, error?: string }>,
 *   signOut: () => Promise<{ success: boolean, error?: string }>,
 *   resetPasswordForEmail: (email: string) => Promise<{ success: boolean, error?: string }>,
 *   updateUserPassword: (pass: string) => Promise<{ success: boolean, error?: string }>
 * }}
 */
export default function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
