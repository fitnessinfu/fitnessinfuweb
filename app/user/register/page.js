'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/user/dashboard';

  // Step: 'form' (initial athlete details) or 'otp' (4-digit email verification)
  const [step, setStep] = useState('form');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);

  // 4-Digit OTP state & refs
  const [otpDigits, setOtpDigits] = useState(['', '', '', '']);
  const digitInputRefs = useRef([]);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [info, setInfo] = useState('');
  const [resendTimer, setResendTimer] = useState(60);

  // Resend countdown timer effect
  useEffect(() => {
    let interval = null;
    if (step === 'otp' && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, resendTimer]);

  // Auto-focus first OTP digit input when entering OTP step
  useEffect(() => {
    if (step === 'otp' && digitInputRefs.current[0]) {
      digitInputRefs.current[0].focus();
    }
  }, [step]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  /**
   * Step 1: Validate athlete info and request 4-digit OTP via email.
   */
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setInfo('');

    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim().toLowerCase();

    // Client-side validations
    if (!cleanName || cleanName.length < 2) {
      setError('Please enter your full name (minimum 2 characters).');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      setError('Please provide a valid email address.');
      return;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (!/[a-zA-Z]/.test(formData.password) || !/[0-9]/.test(formData.password)) {
      setError('Password must contain at least one letter and one number.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please verify your password.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, name: cleanName }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to send verification code. Please try again.');
        setLoading(false);
        return;
      }

      setStep('otp');
      setResendTimer(60);
      if (data.devCode) {
        const digits = String(data.devCode).split('').slice(0, 4);
        setOtpDigits(digits);
        setInfo(data.message || `Dev Mode: Using test code ${data.devCode}.`);
      } else {
        setOtpDigits(['', '', '', '']);
        setInfo(data.message || `A 4-digit verification code was sent to ${cleanEmail}.`);
      }
      setLoading(false);
    } catch (err) {
      setError('Unable to connect to the server. Please check your network connection.');
      setLoading(false);
    }
  };

  /**
   * Resend 4-digit OTP
   */
  const handleResendOtp = async () => {
    if (resendTimer > 0 || loading) return;

    setError('');
    setInfo('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          name: formData.name.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Unable to resend verification code. Please wait a moment.');
        setLoading(false);
        return;
      }

      setResendTimer(60);
      if (data.devCode) {
        const digits = String(data.devCode).split('').slice(0, 4);
        setOtpDigits(digits);
        setInfo(data.message || `Dev Mode: New test code ${data.devCode} filled.`);
      } else {
        setOtpDigits(['', '', '', '']);
        setInfo(data.message || 'New 4-digit code dispatched to your email.');
        if (digitInputRefs.current[0]) {
          digitInputRefs.current[0].focus();
        }
      }
      setLoading(false);
    } catch (err) {
      setError('Network error while resending verification code.');
      setLoading(false);
    }
  };

  /**
   * Handle single digit entry with auto-advance
   */
  const handleDigitChange = (index, value) => {
    // Only accept numeric digit
    const cleaned = value.replace(/[^0-9]/g, '');
    const newDigits = [...otpDigits];

    if (cleaned.length > 0) {
      // Pick the last entered digit
      newDigits[index] = cleaned[cleaned.length - 1];
      setOtpDigits(newDigits);
      setError('');

      // Auto-advance to next input
      if (index < 3 && digitInputRefs.current[index + 1]) {
        digitInputRefs.current[index + 1].focus();
      }
    } else {
      newDigits[index] = '';
      setOtpDigits(newDigits);
    }
  };

  /**
   * Handle keyboard navigation (backspace jumps to previous box)
   */
  const handleDigitKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!otpDigits[index] && index > 0 && digitInputRefs.current[index - 1]) {
        digitInputRefs.current[index - 1].focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      digitInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 3) {
      digitInputRefs.current[index + 1]?.focus();
    }
  };

  /**
   * Handle pasting a 4-digit code directly into the input boxes
   */
  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').trim();
    const digits = pasted.match(/\d/g);

    if (digits && digits.length >= 4) {
      const four = digits.slice(0, 4);
      setOtpDigits(four);
      setError('');
      if (digitInputRefs.current[3]) {
        digitInputRefs.current[3].focus();
      }
    }
  };

  /**
   * Step 2: Submit registration with verified 4-digit OTP.
   */
  const handleCompleteRegistration = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const otpCode = otpDigits.join('').trim();
    if (otpCode.length !== 4) {
      setError('Please enter all 4 digits of your verification code.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          email: formData.email.trim().toLowerCase(),
          name: formData.name.trim(),
          otp: otpCode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Verification failed. Please check your code and try again.');
        setLoading(false);
        return;
      }

      setSuccess('Email verified! Account created successfully. Preparing your dashboard...');
      setTimeout(() => {
        const target = redirectUrl.startsWith('/') ? redirectUrl : '/user/dashboard';
        router.push(target);
        router.refresh();
      }, 900);
    } catch (err) {
      setError('Unable to reach the server. Please check your connection and try again.');
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {step === 'form' ? (
        <>
          <div className="auth-header">
            <div className="tag">Join The Movement</div>
            <h1 className="auth-title">
              Create <span className="accent">Account</span>
            </h1>
            <p className="auth-subtitle">
              Register to enroll in free &amp; premium courses and start tracking your performance.
            </p>
          </div>

          {error && <div className="auth-alert auth-alert-error" role="alert">{error}</div>}
          {success && <div className="auth-alert auth-alert-success" role="status">{success}</div>}

          <form className="auth-form" onSubmit={handleRequestOtp} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="register-name">
                Full Name
              </label>
              <div className="input-wrapper">
                <input
                  id="register-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  className="form-input"
                  placeholder="Arjun Nair"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="register-email">
                Email Address
              </label>
              <div className="input-wrapper">
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="form-input"
                  placeholder="arjun@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="register-password">
                Password (Min. 8 characters, 1 letter &amp; 1 number)
              </label>
              <div className="input-wrapper">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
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

            <div className="form-group">
              <label className="form-label" htmlFor="register-confirm">
                Confirm Password
              </label>
              <div className="input-wrapper">
                <input
                  id="register-confirm"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  className="form-input"
                  placeholder="••••••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
              id="register-continue-btn"
            >
              {loading ? 'Sending Verification Code...' : 'Verify Email & Continue →'}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account?{' '}
            <Link
              href={`/user/login${redirectUrl ? `?redirect=${encodeURIComponent(redirectUrl)}` : ''}`}
              className="auth-link"
            >
              Sign in here
            </Link>
          </div>
        </>
      ) : (
        <>
          <div className="otp-card-header">
            <span className="otp-step-badge">Security Step 2 of 2</span>
            <h1 className="auth-title">
              Verify <span className="accent">Email</span>
            </h1>
            <p className="auth-subtitle">
              We sent a 4-digit code to{' '}
              <span className="otp-email-highlight">{formData.email}</span>.
              <br />Enter it below to complete registration.
            </p>
          </div>

          {error && <div className="auth-alert auth-alert-error" role="alert">{error}</div>}
          {info && <div className="auth-alert auth-alert-info" role="status">{info}</div>}
          {success && <div className="auth-alert auth-alert-success" role="status">{success}</div>}

          <form onSubmit={handleCompleteRegistration} noValidate>
            <div className="form-group">
              <label className="form-label" style={{ textAlign: 'center' }}>
                Enter 4-Digit Verification Code
              </label>
              <div className="otp-inputs-row" onPaste={handleOtpPaste}>
                {[0, 1, 2, 3].map((idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      digitInputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    className={`otp-digit-box ${otpDigits[idx] ? 'filled' : ''}`}
                    value={otpDigits[idx]}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                    disabled={loading}
                    autoComplete="one-time-code"
                    id={`otp-digit-${idx}`}
                    aria-label={`Digit ${idx + 1} of verification code`}
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading || otpDigits.join('').length !== 4}
              id="register-verify-btn"
            >
              {loading ? 'Verifying & Creating Account...' : 'Complete Registration'}
            </button>

            <div className="otp-meta-actions">
              <button
                type="button"
                className="otp-back-link"
                onClick={() => {
                  setStep('form');
                  setError('');
                  setInfo('');
                }}
                disabled={loading}
              >
                ← Edit details / email
              </button>

              <div className="otp-resend-text">
                {resendTimer > 0 ? (
                  <span>Resend in {resendTimer}s</span>
                ) : (
                  <button
                    type="button"
                    className="otp-resend-btn"
                    onClick={handleResendOtp}
                    disabled={loading}
                  >
                    Resend Code
                  </button>
                )}
              </div>
            </div>
          </form>

          <div className="auth-footer">
            Having trouble?{' '}
            <Link href="/user/login" className="auth-link">
              Back to Sign In
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default function RegisterPage() {
  return (
    <main className="auth-page">
      <Suspense fallback={<div className="auth-container" style={{ textAlign: 'center', padding: '60px 20px' }}>Loading...</div>}>
        <RegisterForm />
      </Suspense>
    </main>
  );
}
