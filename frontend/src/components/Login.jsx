import React, { useState } from 'react';
import { Scale, Loader2, Sparkles } from 'lucide-react';
import { supabase } from '../supabase';
import { login as backendLogin, signup as backendSignup } from '../api';

const Login = ({ onLogin, onBack, initialViewMode = 'login' }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [viewMode, setViewMode] = useState(initialViewMode); // 'login', 'signup', 'forgot', 'update-password'
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleDemoLogin = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await backendLogin('advocate.demo@wakalatai.in', 'WakalatDemo@2026');
      onLogin(res.user);
    } catch (err) {
      setErrorMsg(err.message || 'Demo login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    if (viewMode === 'signup' && !fullName) {
      setErrorMsg('Please enter your full name');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      let data, error;
      if (viewMode === 'login') {
        ({ data, error } = await supabase.auth.signInWithPassword({ email, password }));
      } else {
        ({ data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } }
        }));

        if (data?.user?.identities && data.user.identities.length === 0) {
          error = { message: 'An account with this email already exists. Please log in.' };
          data = null;
        } else if (data?.user && !data?.session) {
          const loginResponse = await supabase.auth.signInWithPassword({ email, password });
          if (loginResponse.data?.session) {
            data = loginResponse.data;
            error = loginResponse.error;
          }
        }
      }

      if (error) {
        // If Supabase is unreachable (network / DNS error), fall back cleanly to Express auth
        const msg = (error.message || '').toLowerCase();
        if (msg.includes('fetch') || msg.includes('network') || msg.includes('timeout')) {
          const fallbackRes = viewMode === 'signup'
            ? await backendSignup(email, password, fullName)
            : await backendLogin(email, password);
          onLogin(fallbackRes.user);
          return;
        }
        setErrorMsg(error.message);
      } else if (data?.user && !data?.session && viewMode === 'signup') {
        setSuccessMsg('Account created! Please check your email for the confirmation link.');
      } else if (data?.user) {
        onLogin(data.user);
      }
    } catch (err) {
      // Network/DNS exception from Supabase client -> fallback to Express backend auth
      try {
        const fallbackRes = viewMode === 'signup'
          ? await backendSignup(email, password, fullName)
          : await backendLogin(email, password);
        onLogin(fallbackRes.user);
      } catch (backendErr) {
        setErrorMsg(backendErr.message || 'Unable to sign in. Please ensure the backend server is running.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg('Please enter your email address');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });
      if (error) {
        setErrorMsg(error.message);
      } else {
        setSuccessMsg('Password reset link sent! Check your email.');
      }
    } catch (err) {
      setErrorMsg('Password reset email service is currently offline. Use Demo Advocate Login or contact support.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!password) {
      setErrorMsg('Please enter a new password');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMsg(error.message);
      } else {
        setSuccessMsg('Password updated successfully! Logging you in...');
        setTimeout(() => {
          onLogin();
        }, 1500);
      }
    } catch (err) {
      setErrorMsg(`Unexpected Error: ${err.message || 'Check console'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    try {
      const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
      if (error) throw error;
    } catch (err) {
      setErrorMsg('Google OAuth requires active Supabase configuration. Use Email/Password or Quick Advocate Demo below.');
    }
  };

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a' }} className="animate-fade-in">
      <div className="login-box" style={{ display: 'flex', width: '78vw', height: '84vh', maxWidth: '1200px', maxHeight: '820px', minHeight: '600px', background: '#fff', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
        {/* Left Pane - 3D Courtroom Graphic */}
        <div className="hide-on-mobile" style={{
          flex: 1,
          background: 'linear-gradient(135deg, #052e16 0%, #064e3b 100%)',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          borderRight: '1px solid rgba(0,0,0,0.1)'
        }}>
          <img
            src="/images/vakil-3d-court.jpg"
            alt="Wakalat AI 3D Courtroom"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.92
            }}
          />
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(6, 78, 59, 0.25) 0%, rgba(2, 6, 23, 0.88) 100%)'
          }} />
          <div style={{ color: '#fff', textAlign: 'left', zIndex: 2, padding: '2.5rem', width: '100%' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(16, 185, 129, 0.22)', border: '1px solid rgba(16, 185, 129, 0.45)', padding: '5px 12px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700, color: '#a7f3d0', marginBottom: '0.85rem' }}>
              <Scale size={14} /> BNS • BNSS • BSA 2023 READY
            </div>
            <h1 style={{ fontSize: '2.15rem', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.02em', color: '#ffffff' }}>Wakalat AI Chambers</h1>
            <p style={{ fontSize: '1.02rem', opacity: 0.88, margin: 0, lineHeight: 1.5, color: '#e2e8f0' }}>
              Next-generation legal research, court-ready petition drafting, and multi-party Aadhaar eSign in one unified OS.
            </p>
          </div>
        </div>

        {/* Right Pane - Form */}
        <div className="login-form-pane" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflowY: 'auto', padding: '2rem 0' }}>
          <button onClick={onBack} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontWeight: 600 }}>
            &larr; Back
          </button>

          <div className="login-form-inner" style={{ width: '100%', maxWidth: '420px', padding: '2rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
              <div className="sidebar-logo" style={{ justifyContent: 'center', marginBottom: '1rem' }}>
                <Scale size={30} color="#059669" />
                <div style={{ fontSize: '1.45rem', color: '#111827', letterSpacing: '0.08em', fontWeight: 800 }}>WAKALAT<span style={{ color: '#10b981' }}>AI</span></div>
              </div>
              <h2 style={{ color: '#111827', fontSize: '1.85rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                {viewMode === 'login' ? 'Welcome Back' : viewMode === 'signup' ? 'Create Account' : viewMode === 'update-password' ? 'Set New Password' : 'Reset Password'}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                {viewMode === 'login' ? 'Sign in to access your chambers workspace' : viewMode === 'signup' ? 'Sign up to start your free trial' : viewMode === 'update-password' ? 'Enter your new password below' : 'Enter your email to receive a reset link'}
              </p>
            </div>

            {viewMode !== 'forgot' && viewMode !== 'update-password' && (
              <>
                <button type="button" className="login-google-btn" onClick={handleGoogleLogin}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 48 48">
                    <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
                    <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
                    <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
                    <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
                  </svg>
                  Continue with Google
                </button>

                <button
                  type="button"
                  onClick={handleDemoLogin}
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    marginTop: '0.65rem',
                    padding: '0.75rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid #a7f3d0',
                    background: '#ecfdf5',
                    color: '#065f46',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <Sparkles size={16} color="#059669" /> Quick Advocate Demo Access
                </button>

                <div style={{ display: 'flex', alignItems: 'center', margin: '1.25rem 0', color: 'var(--text-secondary)' }}>
                  <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
                  <span style={{ padding: '0 1rem', fontSize: '0.8rem', fontWeight: 500, letterSpacing: '0.05em' }}>OR</span>
                  <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
                </div>
              </>
            )}

            <form onSubmit={viewMode === 'forgot' ? handleResetPassword : viewMode === 'update-password' ? handleUpdatePassword : handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {viewMode === 'signup' && (
                <div>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.95rem', background: '#f8fafc', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              )}

              {viewMode !== 'update-password' && (
                <div>
                  <input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.95rem', background: '#f8fafc', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              )}

              {viewMode !== 'forgot' && (
                <div>
                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.95rem', background: '#f8fafc', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              )}

              {errorMsg && (
                <div style={{ color: '#ef4444', fontSize: '0.875rem', textAlign: 'center', padding: '0.5rem', background: '#fef2f2', borderRadius: '6px' }}>
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div style={{ color: '#10b981', fontSize: '0.875rem', textAlign: 'center', padding: '0.5rem', background: '#ecfdf5', borderRadius: '6px' }}>
                  {successMsg}
                </div>
              )}

              {viewMode === 'login' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    <input type="checkbox" defaultChecked style={{ accentColor: 'var(--accent-main)', width: '16px', height: '16px' }} /> Remember me
                  </label>
                  <a href="#" className="login-forgot-link" onClick={(e) => { e.preventDefault(); setViewMode('forgot'); setErrorMsg(''); setSuccessMsg(''); }}>
                    Forgot password?
                  </a>
                </div>
              )}

              <button
                type="submit"
                className="btn-primary"
                disabled={isLoading}
                style={{ padding: '0.875rem', fontSize: '1rem', marginTop: '0.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                {isLoading ? <Loader2 className="spinner" size={20} /> : viewMode === 'login' ? 'Sign In' : viewMode === 'signup' ? 'Create Account' : viewMode === 'update-password' ? 'Update Password' : 'Send Reset Link'}
              </button>

              {viewMode === 'forgot' ? (
                <p style={{ textAlign: 'center', fontSize: '0.875rem', marginTop: '0.75rem', color: 'var(--text-secondary)' }}>
                  <a href="#" onClick={(e) => { e.preventDefault(); setViewMode('login'); setErrorMsg(''); setSuccessMsg(''); }} style={{ color: 'var(--accent-main)', fontWeight: 600, textDecoration: 'none' }}>
                    &larr; Back to sign in
                  </a>
                </p>
              ) : (
                <p style={{ textAlign: 'center', fontSize: '0.875rem', marginTop: '0.75rem', color: 'var(--text-secondary)' }}>
                  {viewMode === 'login' ? "Don't have an account? " : "Already have an account? "}
                  <a href="#" onClick={(e) => { e.preventDefault(); setViewMode(viewMode === 'login' ? 'signup' : 'login'); setErrorMsg(''); setSuccessMsg(''); }} style={{ color: 'var(--accent-main)', fontWeight: 600, textDecoration: 'none' }}>
                    {viewMode === 'login' ? 'Sign up' : 'Sign in'}
                  </a>
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
