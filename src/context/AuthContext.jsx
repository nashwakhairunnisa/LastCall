import React, { createContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const isConfigured = isSupabaseConfigured();

  // Helper to clear recovery state and remove hash fragment from URL
  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
    if (typeof window !== 'undefined' && window.history && window.history.replaceState) {
      const cleanUrl = window.location.pathname + window.location.search;
      window.history.replaceState(null, '', cleanUrl);
    }
  }, []);

  // 1. Initialize session and subscribe to auth state changes
  useEffect(() => {
    if (!isConfigured || !supabase) {
      setLoading(false);
      return;
    }

    // Check if initial URL hash contains password recovery token
    if (typeof window !== 'undefined' && window.location.hash) {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      if (hashParams.get('type') === 'recovery') {
        setIsPasswordRecovery(true);
      }
    }

    // Get current session
    supabase.auth
      .getSession()
      .then(({ data: { session: currentSession }, error }) => {
        if (error) {
          console.error('[LastCall Auth] Failed to get session:', error);
        }
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setLoading(false);
      })
      .catch((err) => {
        console.error('[LastCall Auth] Unexpected session error:', err);
        setLoading(false);
      });

    // Listen for auth state transitions (SIGN_IN, SIGN_OUT, TOKEN_REFRESHED, PASSWORD_RECOVERY, etc.)
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
      setLoading(false);

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isConfigured]);

  // 2. Action: Sign Up (Register)
  const signUp = useCallback(
    async (email, password) => {
      if (!isConfigured || !supabase) {
        return {
          success: false,
          error: 'Supabase is not configured. Please provide VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
        };
      }

      try {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password
        });

        if (error) {
          return { success: false, error: error.message };
        }

        return {
          success: true,
          user: data.user,
          session: data.session
        };
      } catch (err) {
        return { success: false, error: err.message || 'Registration failed.' };
      }
    },
    [isConfigured]
  );

  // 3. Action: Sign In (Login)
  const signIn = useCallback(
    async (email, password) => {
      if (!isConfigured || !supabase) {
        return {
          success: false,
          error: 'Supabase is not configured. Please configure your .env file.'
        };
      }

      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (error) {
          return { success: false, error: error.message };
        }

        return {
          success: true,
          user: data.user,
          session: data.session
        };
      } catch (err) {
        return { success: false, error: err.message || 'Login failed.' };
      }
    },
    [isConfigured]
  );

  // 4. Action: Sign Out (Logout)
  const signOut = useCallback(async () => {
    if (!isConfigured || !supabase) {
      setUser(null);
      setSession(null);
      return { success: true };
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        return { success: false, error: error.message };
      }
      setUser(null);
      setSession(null);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || 'Sign out failed.' };
    }
  }, [isConfigured]);

  // 5. Action: Send Password Reset Email
  const resetPasswordForEmail = useCallback(
    async (email) => {
      if (!isConfigured || !supabase) {
        return {
          success: false,
          error: 'Supabase is not configured.'
        };
      }

      try {
        const redirectUrl = typeof window !== 'undefined' ? window.location.origin : undefined;
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: redirectUrl
        });

        if (error) {
          return { success: false, error: error.message };
        }

        return { success: true };
      } catch (err) {
        return { success: false, error: err.message || 'Failed to send password reset email.' };
      }
    },
    [isConfigured]
  );

  // 6. Action: Update User Password (after recovery link)
  const updateUserPassword = useCallback(
    async (newPassword) => {
      if (!isConfigured || !supabase) {
        return { success: false, error: 'Supabase is not configured.' };
      }

      try {
        const { data, error } = await supabase.auth.updateUser({
          password: newPassword
        });

        if (error) {
          return { success: false, error: error.message };
        }

        clearPasswordRecovery();

        return { success: true, user: data?.user };
      } catch (err) {
        return { success: false, error: err.message || 'Failed to update password.' };
      }
    },
    [isConfigured, clearPasswordRecovery]
  );

  const value = {
    user,
    session,
    loading,
    isConfigured,
    isAuthenticated: Boolean(user),
    isPasswordRecovery,
    clearPasswordRecovery,
    signUp,
    signIn,
    signOut,
    resetPasswordForEmail,
    updateUserPassword
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
