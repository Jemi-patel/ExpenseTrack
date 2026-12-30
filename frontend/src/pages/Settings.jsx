
import { useEffect, useState } from 'react';
import {
  UserRound,
  Bell,
  Shield,
  Palette,
  ChevronDown,
  Save,
  X,
  Eye,
  EyeOff,
  CheckCircle2
} from 'lucide-react';

import api from '../services/api';
import '../styles/settings.css';

const defaultNotifications = {
  budgetAlerts: true,
  spendingReminders: true,
  goalUpdates: true
};

export default function Settings({ user, onUserUpdated }) {
  const [activeSection, setActiveSection] = useState('');

  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });

  const [password, setPassword] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [notifications, setNotifications] = useState(() => {
    try {
      return {
        ...defaultNotifications,
        ...JSON.parse(localStorage.getItem('expensetrack_notifications') || '{}')
      };
    } catch {
      return defaultNotifications;
    }
  });

  const [preferences, setPreferences] = useState(() => ({
    currency: localStorage.getItem('expensetrack_currency') || 'INR',
    theme: localStorage.getItem('expensetrack_theme') || 'light'
  }));

  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setProfile({
      name: user?.name || '',
      email: user?.email || ''
    });
  }, [user]);

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme;
    localStorage.setItem('expensetrack_theme', preferences.theme);
  }, [preferences.theme]);

  const showFeedback = (text, isError = false) => {
    setMessage(isError ? '' : text);
    setError(isError ? text : '');
  };

  const toggleSection = (section) => {
    setActiveSection(previous => previous === section ? '' : section);
    setMessage('');
    setError('');
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    showFeedback('');

    try {
      const response = await api.put('/auth/profile', profile);

      onUserUpdated?.(response.data.user);

      localStorage.setItem(
        'expensetrack_user',
        JSON.stringify(response.data.user)
      );

      showFeedback(response.data.message || 'Profile updated successfully.');
    } catch (err) {
      showFeedback(
        err.response?.data?.message || 'Could not update profile.',
        true
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    showFeedback('');

    try {
      const response = await api.put('/auth/change-password', password);

      setPassword({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });

      showFeedback(response.data.message || 'Password changed successfully.');
    } catch (err) {
      showFeedback(
        err.response?.data?.message || 'Could not change password.',
        true
      );
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationChange = (key) => {
    setNotifications(previous => {
      const updated = {
        ...previous,
        [key]: !previous[key]
      };

      localStorage.setItem(
        'expensetrack_notifications',
        JSON.stringify(updated)
      );

      return updated;
    });
  };

  const handlePreferenceChange = (key, value) => {
    setPreferences(previous => ({
      ...previous,
      [key]: value
    }));

    if (key === 'currency') {
      localStorage.setItem('expensetrack_currency', value);
    }
  };

  const sections = [
    {
      id: 'personal',
      title: 'Personal information',
      description: 'Update your name, email and profile details',
      icon: UserRound
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Manage budget alerts and reminders',
      icon: Bell
    },
    {
      id: 'security',
      title: 'Security',
      description: 'Change password and manage account security',
      icon: Shield
    },
    {
      id: 'appearance',
      title: 'Appearance',
      description: 'Customize your application experience',
      icon: Palette
    }
  ];

  return (
    <div className="content-page settings-page">
      <div className="page-title-row">
        <div>
          <div className="eyebrow">MAKE IT YOURS</div>
          <h1>Settings</h1>
        </div>
      </div>

      <div className="panel settings-panel">
        {sections.map(({ id, title, description, icon: Icon }) => (
          <div className="settings-section" key={id}>
            <button
              className={`setting-row ${activeSection === id ? 'setting-active' : ''}`}
              type="button"
              onClick={() => toggleSection(id)}
            >
              <div className="setting-icon">
                <Icon size={19} />
              </div>

              <div className="setting-content">
                <strong>{title}</strong>
                <p>{description}</p>
              </div>

              <ChevronDown
                className={`setting-arrow ${activeSection === id ? 'arrow-open' : ''}`}
                size={20}
              />
            </button>

            {activeSection === id && (
              <div className="setting-details">
                {id === 'personal' && (
                  <form onSubmit={handleProfileSave}>
                    <div className="settings-form-grid">
                      <label>
                        Full name
                        <input
                          type="text"
                          value={profile.name}
                          onChange={e => setProfile({
                            ...profile,
                            name: e.target.value
                          })}
                          required
                        />
                      </label>

                      <label>
                        Email address
                        <input
                          type="email"
                          value={profile.email}
                          onChange={e => setProfile({
                            ...profile,
                            email: e.target.value
                          })}
                          required
                        />
                      </label>
                    </div>

                    <button className="settings-save-button" disabled={loading}>
                      <Save size={15} />
                      {loading ? 'Saving...' : 'Save changes'}
                    </button>
                  </form>
                )}

                {id === 'notifications' && (
                  <div className="settings-options">
                    {[
                      ['budgetAlerts', 'Budget alerts', 'Get notified when you approach your budget limit.'],
                      ['spendingReminders', 'Spending reminders', 'Receive reminders to review your spending.'],
                      ['goalUpdates', 'Savings goal updates', 'Keep track of your savings goal progress.']
                    ].map(([key, title, description]) => (
                      <div className="settings-option" key={key}>
                        <div>
                          <strong>{title}</strong>
                          <p>{description}</p>
                        </div>

                        <label className="settings-switch">
                          <input
                            type="checkbox"
                            checked={notifications[key]}
                            onChange={() => handleNotificationChange(key)}
                          />
                          <span />
                        </label>
                      </div>
                    ))}
                  </div>
                )}

                {id === 'security' && (
                  <form onSubmit={handlePasswordSave}>
                    <div className="password-heading">
                      <p>Use a strong password with at least 8 characters.</p>
                      <button
                        type="button"
                        className="password-visibility"
                        onClick={() => setShowPasswords(!showPasswords)}
                      >
                        {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                        {showPasswords ? 'Hide' : 'Show'} passwords
                      </button>
                    </div>

                    <div className="settings-form-grid password-grid">
                      <label>
                        Current password
                        <input
                          type={showPasswords ? 'text' : 'password'}
                          value={password.currentPassword}
                          onChange={e => setPassword({
                            ...password,
                            currentPassword: e.target.value
                          })}
                          required
                        />
                      </label>

                      <label>
                        New password
                        <input
                          type={showPasswords ? 'text' : 'password'}
                          value={password.newPassword}
                          onChange={e => setPassword({
                            ...password,
                            newPassword: e.target.value
                          })}
                          minLength={8}
                          required
                        />
                      </label>

                      <label>
                        Confirm new password
                        <input
                          type={showPasswords ? 'text' : 'password'}
                          value={password.confirmPassword}
                          onChange={e => setPassword({
                            ...password,
                            confirmPassword: e.target.value
                          })}
                          minLength={8}
                          required
                        />
                      </label>
                    </div>

                    <button className="settings-save-button" disabled={loading}>
                      <Shield size={15} />
                      {loading ? 'Updating...' : 'Update password'}
                    </button>
                  </form>
                )}

                {id === 'appearance' && (
                  <div className="settings-form-grid">
                    <label>
                      Currency
                      <select
                        value={preferences.currency}
                        onChange={e => handlePreferenceChange('currency', e.target.value)}
                      >
                        <option value="INR">Indian Rupee (₹)</option>
                        <option value="USD">US Dollar ($)</option>
                        <option value="EUR">Euro (€)</option>
                        <option value="GBP">British Pound (£)</option>
                      </select>
                    </label>

                    <label>
                      Application theme
                      <select
                        value={preferences.theme}
                        onChange={e => handlePreferenceChange('theme', e.target.value)}
                      >
                        <option value="light">Light mode</option>
                        <option value="dark">Dark mode</option>
                      </select>
                    </label>
                  </div>
                )}

                {message && (
                  <div className="settings-feedback success">
                    <CheckCircle2 size={16} />
                    {message}
                  </div>
                )}

                {error && (
                  <div className="settings-feedback error">
                    <X size={16} />
                    {error}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
