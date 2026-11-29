import React, { useState, useEffect } from 'react';
import {
  LogIn,
  UserPlus,
  KeyRound,
  Mail,
  Lock,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  ShieldCheck
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Button from '../common/Button.jsx';
import Input from '../common/Input.jsx';
import useAuth from '../../hooks/useAuth.js';
import './AuthModal.css';

/**
 * AuthModal Component
 * Handles User Sign In, Registration, Forgot Password, and Password Reset
 * adhering strictly to the LastCall design system and security guidelines.
 *
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {'login'|'register'|'forgot_password'|'update_password'} [props.initialMode='login']
 * @param {(msg: string, type?: string) => void} props.onToast
 */
export default function AuthModal({
  isOpen,
  onClose,
  initialMode = 'login',
  onToast
}) {
  const {
    isConfigured,
    signIn,
    signUp,
    resetPasswordForEmail,
    updateUserPassword,
    clearPasswordRecovery
  } = useAuth();

  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Sync mode when modal opens
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setErrorMessage(null);
      setSuccessMessage(null);
      setEmail('');
      setPassword('');
      setConfirmPassword('');
    }
  }, [isOpen, initialMode]);

  // Basic email syntax validation
  const isValidEmail = (val) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!isConfigured) {
      setErrorMessage(
        'Supabase is not configured yet. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file to enable cloud authentication.'
      );
      return;
    }

    // Client-side validations
    if (mode !== 'update_password') {
      if (!email.trim()) {
        setErrorMessage('Email address is required.');
        return;
      }
      if (!isValidEmail(email)) {
        setErrorMessage('Please enter a valid email address.');
        return;
      }
    }

    if (mode === 'login' || mode === 'register' || mode === 'update_password') {
      if (!password) {
        setErrorMessage('Password is required.');
        return;
      }
      if (password.length < 6) {
        setErrorMessage('Password must be at least 6 characters.');
        return;
      }
    }

    if (mode === 'register' || mode === 'update_password') {
      if (password !== confirmPassword) {
        setErrorMessage('Passwords do not match.');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        const result = await signIn(email, password);
        if (result.success) {
          if (onToast) onToast('Welcome back! Signed in successfully.', 'success');
          onClose();
        } else {
          setErrorMessage(result.error || 'Failed to sign in. Please verify your credentials.');
        }
      } else if (mode === 'register') {
        const result = await signUp(email, password);
        if (result.success) {
          setSuccessMessage(
            'Account created successfully! If email confirmation is enabled on your project, please check your inbox to confirm your email before logging in.'
          );
          if (onToast) onToast('Account created successfully!', 'success');
        } else {
          setErrorMessage(result.error || 'Failed to create account.');
        }
      } else if (mode === 'forgot_password') {
        const result = await resetPasswordForEmail(email);
        if (result.success) {
          setSuccessMessage(
            `Password reset link has been sent to ${email.trim()}. Please check your inbox and spam folder.`
          );
          if (onToast) onToast('Reset email sent!', 'info');
        } else {
          setErrorMessage(result.error || 'Failed to send password reset email.');
        }
      } else if (mode === 'update_password') {
        const result = await updateUserPassword(password);
        if (result.success) {
          setSuccessMessage('Password updated successfully! Your account is now secured.');
          if (onToast) onToast('Password updated successfully! Your account is secured.', 'success');
          if (clearPasswordRecovery) clearPasswordRecovery();
          setPassword('');
          setConfirmPassword('');
          setTimeout(() => {
            onClose();
          }, 1500);
        } else {
          setErrorMessage(result.error || 'Failed to update password. Please try again or request a new reset link.');
        }
      }
    } catch (err) {
      setErrorMessage(err.message || 'An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTitle = () => {
    switch (mode) {
      case 'register':
        return 'Create Your Account';
      case 'forgot_password':
        return 'Reset Your Password';
      case 'update_password':
        return 'Enter New Password';
      default:
        return 'Sign In to LastCall';
    }
  };

  const getSubtitle = () => {
    switch (mode) {
      case 'register':
        return 'Enable cloud sync to protect and access your inventory on any device.';
      case 'forgot_password':
        return 'Enter your email address and we will send you a password recovery link.';
      case 'update_password':
        return 'Choose a strong password to secure your account.';
      default:
        return 'Access your synced cloud inventory across all your phones, tablets, and computers.';
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={getTitle()}
      subtitle={getSubtitle()}
      maxWidth="460px"
    >
      <div className="auth-modal-content">
        {/* Unconfigured Alert Notice */}
        {!isConfigured && (
          <div className="auth-alert-box auth-alert-warning" role="alert">
            <AlertTriangle size={18} className="auth-alert-icon" />
            <div>
              <strong>Supabase Credentials Needed</strong>
              <p>
                To enable user authentication and database sync, configure{' '}
                <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in your{' '}
                <code>.env</code> file.
              </p>
            </div>
          </div>
        )}

        {/* Error Alert Box */}
        {errorMessage && (
          <div className="auth-alert-box auth-alert-danger" role="alert">
            <AlertTriangle size={18} className="auth-alert-icon" />
            <div>{errorMessage}</div>
          </div>
        )}

        {/* Success Alert Box */}
        {successMessage && (
          <div className="auth-alert-box auth-alert-success" role="status">
            <CheckCircle2 size={18} className="auth-alert-icon" />
            <div>{successMessage}</div>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {mode !== 'update_password' && (
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus={mode !== 'update_password'}
              icon={Mail}
              autoComplete="email"
            />
          )}

          {mode !== 'forgot_password' && (
            <Input
              label={mode === 'update_password' ? 'New Password' : 'Password'}
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              icon={Lock}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          )}

          {(mode === 'register' || mode === 'update_password') && (
            <Input
              label="Confirm Password"
              type="password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              icon={Lock}
              autoComplete="new-password"
            />
          )}

          {/* Form Actions */}
          <div className="auth-submit-container">
            <Button
              type="submit"
              variant="primary"
              size="md"
              icon={
                mode === 'register'
                  ? UserPlus
                  : mode === 'forgot_password'
                  ? Mail
                  : mode === 'update_password'
                  ? KeyRound
                  : LogIn
              }
              disabled={isSubmitting || !isConfigured}
              className="auth-submit-btn"
            >
              {isSubmitting
                ? 'Processing...'
                : mode === 'register'
                ? 'Create Account'
                : mode === 'forgot_password'
                ? 'Send Reset Link'
                : mode === 'update_password'
                ? 'Update Password'
                : 'Sign In'}
            </Button>
          </div>
        </form>

        {/* Mode Switcher Links */}
        <div className="auth-mode-links">
          {mode === 'login' && (
            <>
              <button
                type="button"
                className="auth-link-btn"
                onClick={() => {
                  setMode('forgot_password');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
              >
                Forgot your password?
              </button>
              <div className="auth-switch-prompt">
                Don't have an account?{' '}
                <button
                  type="button"
                  className="auth-link-bold"
                  onClick={() => {
                    setMode('register');
                    setErrorMessage(null);
                    setSuccessMessage(null);
                  }}
                >
                  Create one now
                </button>
              </div>
            </>
          )}

          {mode === 'register' && (
            <div className="auth-switch-prompt">
              Already have an account?{' '}
              <button
                type="button"
                className="auth-link-bold"
                onClick={() => {
                  setMode('login');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
              >
                Sign in here
              </button>
            </div>
          )}

          {(mode === 'forgot_password' || mode === 'update_password') && (
            <button
              type="button"
              className="auth-link-btn"
              onClick={() => {
                if (mode === 'update_password' && clearPasswordRecovery) {
                  clearPasswordRecovery();
                }
                setMode('login');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
            >
              &larr; Back to Sign In
            </button>
          )}
        </div>

        {/* Security / Privacy Assurance */}
        <div className="auth-privacy-footer">
          <ShieldCheck size={14} />
          <span>
            100% Protected with PostgreSQL Row Level Security (RLS). Your data is strictly
            accessible only by your verified login.
          </span>
        </div>
      </div>
    </Modal>
  );
}
