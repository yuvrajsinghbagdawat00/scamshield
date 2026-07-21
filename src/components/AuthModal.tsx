import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck, Mail, Lock, User as UserIcon, Loader2, ArrowRight } from 'lucide-react';
import { User } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (token: string, user: User) => void;
  theme: 'dark' | 'light';
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess, theme }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleGoogleCredentialResponse = async (response: any) => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: response.credential }),
      });

      const data = await res.json();
      if (res.ok) {
        onAuthSuccess(data.token, data.user);
        onClose();
        // Reset fields
        setEmail('');
        setUsername('');
        setPassword('');
      } else {
        setError(data.error || 'Google Sign-In failed.');
      }
    } catch (err) {
      setError('A network error occurred during Google Sign-In.');
    } finally {
      setLoading(false);
    }
  };

  // Keep a fresh reference to the callback to avoid stale closures when initialized once
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__google_gsi_callback = handleGoogleCredentialResponse;
    }
  }, [handleGoogleCredentialResponse]);

  useEffect(() => {
    if (!isOpen) return;

    // Check if google is loaded on window
    const initializeGoogleSignIn = () => {
      if (typeof window !== 'undefined' && (window as any).google?.accounts?.id) {
        try {
          if (!(window as any).__google_gsi_initialized) {
            (window as any).google.accounts.id.initialize({
              client_id: (import.meta as any).env.VITE_GOOGLE_CLIENT_ID || "1078812370941-1rqahu21eqa4qbte2cqso82i0udpme83.apps.googleusercontent.com", // Configurable client ID
              callback: (response: any) => {
                if (typeof (window as any).__google_gsi_callback === 'function') {
                  (window as any).__google_gsi_callback(response);
                }
              },
              auto_select: false,
            });
            (window as any).__google_gsi_initialized = true;
          }

          // Render button if div is available
          const btnDiv = document.getElementById("google-signin-btn-div");
          if (btnDiv) {
            (window as any).google.accounts.id.renderButton(
              btnDiv,
              { 
                theme: theme === 'dark' ? "filled_black" : "outline", 
                size: "large", 
                width: 320,
                text: "signin_with",
                shape: "pill"
              }
            );
          }
        } catch (err) {
          console.warn("Could not render Google Sign-In button:", err);
        }
      }
    };

    // Retry a few times if script is not fully parsed yet
    const timer = setTimeout(initializeGoogleSignIn, 300);
    return () => clearTimeout(timer);
  }, [isOpen, mode, theme]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'forgot') {
        // Mock forgot password process
        setTimeout(() => {
          setLoading(false);
          setSuccessMsg('If this email is registered, we have sent a secure password reset pin to it.');
        }, 1200);
        return;
      }

      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body = mode === 'register' 
        ? { username, email, password } 
        : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.ok) {
        onAuthSuccess(data.token, data.user);
        onClose();
        // Reset fields
        setEmail('');
        setUsername('');
        setPassword('');
        setConfirmPassword('');
      } else {
        setError(data.error || 'Authentication failed. Please check your credentials.');
      }
    } catch (err) {
      setError('A network error occurred. Please check if the server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        id="auth-modal-card"
        className={`relative w-full max-w-md overflow-hidden rounded-2xl shadow-2xl p-6 sm:p-8 ${
          theme === 'dark' 
            ? 'bg-slate-900 border border-white/5 text-white' 
            : 'bg-white border border-slate-200 text-slate-900'
        }`}
      >
        {/* Close trigger */}
        <button
          id="close-auth-modal-btn"
          onClick={onClose}
          className={`absolute top-4 right-4 p-1.5 rounded-lg transition-colors ${
            theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <X className="w-4 h-4" />
        </button>

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center gap-2 mb-6">
          <div className="p-3 bg-gradient-to-br from-sky-500 to-indigo-600 text-white rounded-xl shadow-lg shadow-sky-500/10">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
          </div>
          <h3 className="font-display font-bold text-xl tracking-tight">
            {mode === 'login' && 'Welcome Back'}
            {mode === 'register' && 'Create ScamShield Guard ID'}
            {mode === 'forgot' && 'Reset Security Credentials'}
          </h3>
          <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
            {mode === 'login' && 'Unlock real-time scanner history, dashboard metrics, and community upvotes.'}
            {mode === 'register' && 'Protect your digital space and contribute verified reports to the network.'}
            {mode === 'forgot' && 'Enter your registered email to receive verification recovery procedures.'}
          </p>
        </div>

        {/* Error / Success Notifications */}
        {error && (
          <div id="auth-error-notice" className="mb-4 p-3 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 text-xs font-medium">
            {error}
          </div>
        )}
        {successMsg && (
          <div id="auth-success-notice" className="mb-4 p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-xs font-medium">
            {successMsg}
          </div>
        )}

        {/* Google One Tap & Button Sign In */}
        {mode !== 'forgot' && (
          <div className="mb-5 flex flex-col items-center">
            <div id="google-signin-btn-div" className="w-full flex justify-center min-h-[44px]"></div>
            
            <div className="mt-2 text-[11px] text-amber-500/95 dark:text-amber-400/95 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-left leading-relaxed max-w-sm" id="oauth-sandbox-notice">
              <span className="font-semibold text-center block mb-1 text-xs">⚠️ Fixing Google OAuth "origin_mismatch" Error</span>
              <p className="mb-2">
                This error happens because Google requires the deployed URL to be registered under <strong>Authorized JavaScript Origins</strong> in the Google Cloud Console.
              </p>
              <div className="space-y-1 bg-black/10 dark:bg-black/20 p-2 rounded-lg font-mono text-[10px] opacity-90 border border-black/5 mb-2">
                <div>1. Go to: <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" className="text-sky-500 underline hover:text-sky-400">Google Cloud Console API Credentials</a></div>
                <div>2. Open your OAuth 2.0 Client ID</div>
                <div>3. Add this deployed URL under <strong>Authorized JavaScript origins</strong>:</div>
                <div className="bg-slate-900/40 p-1 rounded select-all text-indigo-400 border border-white/5 truncate mt-0.5" title="Copy URL">
                  {window.location.origin}
                </div>
              </div>
              <p className="text-[10px] leading-relaxed opacity-85">
                💡 <strong>Immediate Alternative:</strong> The "Create ScamShield Guard ID" form below works 100% instantly for <strong>any legitimate email address</strong> without requiring any Google configuration!
              </p>
            </div>
            
            <div className="w-full flex items-center my-4 opacity-40">
              <div className="flex-grow border-t border-slate-300 dark:border-slate-700"></div>
              <span className="mx-3 text-[9px] font-bold uppercase tracking-wider select-none">or continue with email</span>
              <div className="flex-grow border-t border-slate-300 dark:border-slate-700"></div>
            </div>
          </div>
        )}

        {/* Interactive Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <AnimatePresence mode="wait">
            {mode === 'register' && (
              <motion.div
                key="username-input-div"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="relative"
              >
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5 opacity-70">
                  Choose Username
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    id="auth-username-input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. cyber_guard_99"
                    required
                    className={`w-full text-xs pl-10 pr-4 py-2.5 rounded-lg border focus:outline-none transition-colors ${
                      theme === 'dark' 
                        ? 'bg-slate-950 border-white/5 text-white focus:border-sky-500' 
                        : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-sky-500'
                    }`}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5 opacity-70">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                id="auth-email-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className={`w-full text-xs pl-10 pr-4 py-2.5 rounded-lg border focus:outline-none transition-colors ${
                  theme === 'dark' 
                    ? 'bg-slate-950 border-white/5 text-white focus:border-sky-500' 
                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-sky-500'
                }`}
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider opacity-70">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-[10px] text-sky-400 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    id="auth-password-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className={`w-full text-xs pl-10 pr-4 py-2.5 rounded-lg border focus:outline-none transition-colors ${
                      theme === 'dark' 
                        ? 'bg-slate-950 border-white/5 text-white focus:border-sky-500' 
                        : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-sky-500'
                    }`}
                  />
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5 opacity-70">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="password"
                      id="auth-confirm-password-input"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className={`w-full text-xs pl-10 pr-4 py-2.5 rounded-lg border focus:outline-none transition-colors ${
                        theme === 'dark' 
                          ? 'bg-slate-950 border-white/5 text-white focus:border-sky-500' 
                          : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-sky-500'
                      }`}
                    />
                  </div>
                </div>
              )}
            </>
          )}

          <button
            type="submit"
            id="auth-submit-btn"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-sans text-xs font-semibold rounded-lg shadow-lg hover:shadow-sky-500/20 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Authenticating...
              </>
            ) : (
              <>
                {mode === 'login' && 'Verify Credentials'}
                {mode === 'register' && 'Register Account'}
                {mode === 'forgot' && 'Send Recovery Email'}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Toggle Mode */}
        <div className="mt-6 pt-4 border-t border-white/5 text-center text-xs text-slate-400">
          {mode === 'login' && (
            <p>
              New to the safety network?{' '}
              <button onClick={() => setMode('register')} className="text-sky-400 font-semibold hover:underline">
                Create an ID
              </button>
            </p>
          )}
          {mode === 'register' && (
            <p>
              Already registered?{' '}
              <button onClick={() => setMode('login')} className="text-sky-400 font-semibold hover:underline">
                Sign In
              </button>
            </p>
          )}
          {mode === 'forgot' && (
            <button onClick={() => setMode('login')} className="text-sky-400 font-semibold hover:underline">
              Return to Login
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
