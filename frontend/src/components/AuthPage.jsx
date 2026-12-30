
import { useState } from 'react';
import { Wallet, Eye, EyeOff } from 'lucide-react';

import api from '../services/api';
import '../styles/auth.css';

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setError('');
    setShowPassword(false);
  };

  const submit = async (event) => {
    event.preventDefault();

    setError('');
    setLoading(true);

    try {
      const endpoint =
        mode === 'login' ? '/auth/login' : '/auth/register';

      const payload =
        mode === 'login'
          ? {
              email: form.email,
              password: form.password,
            }
          : form;

      const response = await api.post(endpoint, payload);

      const { token, user } = response.data;

      if (!token) {
        throw new Error(
          'The server did not return an authentication token.'
        );
      }

      localStorage.setItem('expensetrack_token', token);
      localStorage.setItem(
        'expensetrack_user',
        JSON.stringify(user)
      );

      onAuthenticated(user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to connect to the server.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-screen">
      <section className="auth-card">

        {/* Brand */}
        <div className="auth-brand">
          <span className="auth-brand-icon">
            <Wallet size={23} />
          </span>

          <span>ExpenseTrack</span>
        </div>

        {/* Header */}
        <p className="auth-eyebrow">
          YOUR MONEY, ORGANIZED
        </p>

        <h1>
          {mode === 'login'
            ? 'Welcome back'
            : 'Create your account'}
        </h1>

        <p className="auth-subtitle">
          {mode === 'login'
            ? ''
            : ''}
        </p>

        {/* Authentication Tabs */}
        <div className="auth-tabs">
          <button
            type="button"
            className={mode === 'login' ? 'active' : ''}
            onClick={() => switchMode('login')}
          >
            Sign in
          </button>

          <button
            type="button"
            className={mode === 'register' ? 'active' : ''}
            onClick={() => switchMode('register')}
          >
            Create account
          </button>
        </div>

        {/* Authentication Form */}
        <form onSubmit={submit} className="auth-form">

          {/* Full Name - Register Only */}
          {mode === 'register' && (
            <label>
              Full name

              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                placeholder="Your name"
                autoComplete="name"
              />
            </label>
          )}

          {/* Email */}
          <label>
            Email address

            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>

          {/* Password */}
          <label>
            Password

            <span className="auth-password">
              <input
                required
                minLength={6}
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
                placeholder="At least 6 characters"
                autoComplete={
                  mode === 'login'
                    ? 'current-password'
                    : 'new-password'
                }
              />

              <button
                type="button"
                aria-label="Toggle password visibility"
                onClick={() =>
                  setShowPassword((value) => !value)
                }
              >
                {showPassword
                  ? <EyeOff size={17} />
                  : <Eye size={17} />}
              </button>
            </span>
          </label>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
          </button>
        </form>

        {/* Footer */}
        <p className="auth-footnote">
          Your account and transactions are stored in your
          ExpenseTrack database.
        </p>

      </section>
    </main>
  );
}
