'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/user/dashboard';

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForgotMsg, setShowForgotMsg] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email.trim() || !formData.password) {
      setError('Please provide both email and password.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Invalid credentials. Please verify your details.');
        setLoading(false);
        return;
      }

      // Safe client-side redirect
      const target = redirectUrl.startsWith('/') ? redirectUrl : '/user/dashboard';
      router.push(target);
      router.refresh();
    } catch (err) {
      setError('Unable to reach the server. Please check your connection and try again.');
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-header">
        <div className="tag">Member Access</div>
        <h1 className="auth-title">
          Login As <span className="accent">User</span>
        </h1>
        <p className="auth-subtitle">
          Access your enrolled training programs, workout trackers, and performance dashboard.
        </p>
      </div>

      {error && <div className="auth-alert auth-alert-error" role="alert">{error}</div>}

      {showForgotMsg && (
        <div className="auth-alert auth-alert-info">
          To reset your account password, please contact the Fitnessinfu coaching team at{' '}
          <strong style={{ color: '#fff' }}>support@fitnessinfu.com</strong> or message us on WhatsApp with your registered email.
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="email-input">
            Email Address
          </label>
          <div className="input-wrapper">
            <input
              id="email-input"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="form-input"
              placeholder="athlete@example.com"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password-input">
            Password
          </label>
          <div className="input-wrapper">
            <input
              id="password-input"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              className="form-input"
              placeholder="••••••••••••"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
            />
            <button
              type="button"
              className="input-toggle-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <div className="auth-options">
          <label className="auth-checkbox-label">
            <input
              type="checkbox"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleChange}
              disabled={loading}
            />
            <span>Remember me</span>
          </label>
          <button
            type="button"
            className="auth-link"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            onClick={() => setShowForgotMsg((prev) => !prev)}
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          className="auth-submit-btn"
          disabled={loading}
          id="login-submit-btn"
        >
          {loading ? 'Authenticating...' : 'Sign In To Dashboard'}
        </button>
      </form>

      <div className="auth-footer">
        Don&apos;t have an account yet?{' '}
        <Link
          href={`/user/register${redirectUrl ? `?redirect=${encodeURIComponent(redirectUrl)}` : ''}`}
          className="auth-link"
        >
          Register here
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="auth-page">
      <Suspense fallback={<div className="auth-container" style={{ textAlign: 'center', padding: '60px 20px' }}>Loading...</div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
