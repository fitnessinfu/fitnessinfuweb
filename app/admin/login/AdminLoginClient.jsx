'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminLoginClient({ redirectTarget = '/admin/dashboard' }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    if (!formData.email.trim() || !formData.password) {
      setError('Please provide both administrator email and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed. Please verify credentials.');
      }

      router.push(redirectTarget);
      router.refresh();
    } catch (err) {
      setError(err.message || 'Unable to connect to authentication service.');
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(ellipse at 50% 20%, #162848 0%, #0b1528 70%)',
        padding: '24px 16px',
        position: 'relative',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          background: '#0d1b35',
          border: '1px solid rgba(240, 124, 32, 0.35)',
          borderRadius: '8px',
          boxShadow: '0 12px 48px rgba(0, 0, 0, 0.6)',
          padding: '40px 32px',
        }}
      >
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
            <Image src="/logo.jpeg" alt="Fitnessinfu Logo" width={48} height={48} style={{ borderRadius: '6px' }} />
            <div style={{ textAlign: 'left' }}>
              <div
                style={{
                  fontFamily: 'Bebas Neue, sans-serif',
                  fontSize: '1.8rem',
                  letterSpacing: '1px',
                  color: '#fff',
                  lineHeight: '1',
                }}
              >
                FITNESS<span style={{ color: 'var(--orange, #f07c20)' }}>INFU</span>
              </div>
              <div
                style={{
                  fontFamily: 'Barlow Condensed, sans-serif',
                  fontSize: '0.72rem',
                  letterSpacing: '3px',
                  textTransform: 'uppercase',
                  color: 'var(--orange, #f07c20)',
                  fontWeight: 700,
                }}
              >
                Admin Control Panel
              </div>
            </div>
          </Link>
        </div>

        <h2
          style={{
            fontFamily: 'Bebas Neue, sans-serif',
            fontSize: '1.9rem',
            letterSpacing: '1px',
            color: '#fff',
            marginBottom: '6px',
            textAlign: 'center',
          }}
        >
          Administrator <span style={{ color: 'var(--orange, #f07c20)' }}>Sign In</span>
        </h2>
        <p
          style={{
            fontSize: '0.86rem',
            color: 'rgba(255, 255, 255, 0.65)',
            marginBottom: '24px',
            textAlign: 'center',
            lineHeight: 1.5,
          }}
        >
          Enter verified administrator credentials to access platform management.
        </p>

        {error && (
          <div
            role="alert"
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              color: '#fca5a5',
              padding: '12px 14px',
              borderRadius: '4px',
              fontSize: '0.85rem',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div className="admin-form-group">
            <label className="admin-label" htmlFor="admin-email">
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              name="email"
              className="admin-input"
              style={{ width: '100%' }}
              placeholder="admin@fitnessinfu.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="username"
              required
            />
          </div>

          {/* Password */}
          <div className="admin-form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label className="admin-label" htmlFor="admin-password" style={{ marginBottom: 0 }}>
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(255, 255, 255, 0.6)',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  fontFamily: 'Barlow Condensed, sans-serif',
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              className="admin-input"
              style={{ width: '100%' }}
              placeholder="••••••••••••"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
          </div>

          {/* Remember me */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
            <input
              id="admin-remember"
              type="checkbox"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleChange}
              style={{ accentColor: 'var(--orange, #f07c20)', cursor: 'pointer' }}
            />
            <label
              htmlFor="admin-remember"
              style={{ fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.7)', cursor: 'pointer' }}
            >
              Remember this device for 7 days
            </label>
          </div>

          <button
            type="submit"
            className="btn-admin-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '13px' }}
            disabled={loading}
          >
            {loading ? 'Verifying Credentials...' : 'Authenticate & Enter'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.45)' }}>
          <Link href="/" style={{ color: 'var(--orange, #f07c20)', textDecoration: 'none' }}>
            ← Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
