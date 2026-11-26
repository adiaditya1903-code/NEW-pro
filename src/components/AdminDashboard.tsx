import { useState, useEffect, FormEvent, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Lock,
  LogOut,
  Phone,
  RefreshCw,
  Search,
  Shield,
  Users,
  CalendarClock,
} from 'lucide-react';
import './AdminDashboard.css';

interface UserDetailRow {
  id: string;
  nickname: string;
  phone_number: string | null;
  created_at: string;
}

interface AdminDashboardProps {
  onBackToPortfolio: () => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminDashboard({ onBackToPortfolio }: AdminDashboardProps) {
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [visitors, setVisitors] = useState<UserDetailRow[]>([]);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingRows, setLoadingRows] = useState(false);
  const [loadError, setLoadError] = useState('');

  const fetchVisitors = useCallback(async (query: string) => {
    setLoadingRows(true);
    setLoadError('');
    try {
      const qs = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
      const res = await fetch(`/api/admin/user-details${qs}`, {
        credentials: 'same-origin',
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) {
        setLoadError('Failed to fetch visitor records.');
        return;
      }
      const data = (await res.json()) as {
        total: number;
        visitors: UserDetailRow[];
      };
      setTotal(data.total);
      setVisitors(data.visitors);
    } catch {
      setLoadError('Unable to connect to the backend server.');
    } finally {
      setLoadingRows(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function checkSession() {
      try {
        const res = await fetch('/api/admin/session', { credentials: 'same-origin' });
        if (res.ok) {
          const data = (await res.json()) as { authenticated: boolean };
          if (active) {
            setAuthenticated(data.authenticated);
            if (data.authenticated) {
              fetchVisitors('');
            }
          }
        }
      } catch {
        // Server unavailable
      } finally {
        if (active) setCheckingSession(false);
      }
    }
    checkSession();
    return () => {
      active = false;
    };
  }, [fetchVisitors]);

  useEffect(() => {
    if (!authenticated) return;
    const timer = window.setTimeout(() => {
      fetchVisitors(searchQuery);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchQuery, authenticated, fetchVisitors]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!password) {
      setAuthError('Please enter the administrator password.');
      return;
    }
    setLoggingIn(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        authenticated?: boolean;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPassword('');
      setAuthenticated(true);
      fetchVisitors('');
    } catch {
      setAuthError('Unable to reach authentication server.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
    } finally {
      setAuthenticated(false);
      setVisitors([]);
      setTotal(0);
    }
  };

  if (checkingSession) {
    return (
      <main className="admin-page">
        <div className="container admin-center">
          <div className="glass-card admin-auth-card">
            <p className="admin-muted">Verifying administrator session...</p>
          </div>
        </div>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="admin-page">
        <div className="container admin-center">
          <motion.div
            className="glass-card admin-auth-card"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="admin-auth-icon">
              <Lock size={22} />
            </div>
            <span className="admin-eyebrow">Protected Access</span>
            <h1 className="admin-auth-title">USER DETAILS</h1>
            <p className="admin-auth-desc">
              Administrator authentication is required to view visitor submissions.
            </p>

            <form onSubmit={handleLogin} className="admin-auth-form">
              <label htmlFor="admin-password-input" className="sr-only">
                Administrator Password
              </label>
              <input
                id="admin-password-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="admin-input"
                autoFocus
              />

              {authError && (
                <p className="admin-error" role="alert">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                className="u-btn u-btn--cosmos admin-login-btn"
                disabled={loggingIn}
              >
                <span>{loggingIn ? 'Signing in...' : 'Sign In'}</span>
              </button>
            </form>

            <button
              type="button"
              className="u-btn u-btn--skip admin-back-btn"
              onClick={onBackToPortfolio}
            >
              <ArrowLeft size={15} />
              <span>Return to Portfolio</span>
            </button>
          </motion.div>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <div className="container admin-container">
        <header className="admin-topbar">
          <div>
            <span className="admin-eyebrow">
              <Shield size={13} />
              Private Database · Collection: user_details
            </span>
            <h1 className="admin-title">USER DETAILS</h1>
          </div>

          <div className="admin-topbar-actions">
            <button
              type="button"
              className="u-btn u-btn--glass u-btn--sm"
              onClick={onBackToPortfolio}
            >
              <ArrowLeft size={15} />
              <span>Portfolio</span>
            </button>
            <button
              type="button"
              className="u-btn u-btn--glass u-btn--sm"
              onClick={handleLogout}
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <section className="admin-stats-row">
          <div className="glass-card admin-stat-card">
            <span className="admin-stat-icon">
              <Users size={20} />
            </span>
            <div>
              <span className="admin-stat-label">Total Registered Visitors</span>
              <strong className="admin-stat-value">{total}</strong>
            </div>
          </div>

          <div className="glass-card admin-search-card">
            <Search size={17} className="admin-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search visitors by nickname..."
              aria-label="Search visitors by nickname"
              className="admin-search-input"
            />
            <button
              type="button"
              className="icon-btn"
              onClick={() => fetchVisitors(searchQuery)}
              title="Refresh visitor list"
              aria-label="Refresh visitor list"
            >
              <RefreshCw size={15} className={loadingRows ? 'spin' : ''} />
            </button>
          </div>
        </section>

        {loadError && (
          <p className="admin-error" role="alert">
            {loadError}
          </p>
        )}

        <section className="glass-card admin-table-shell" aria-label="Visitor submissions">
          {visitors.length === 0 ? (
            <div className="admin-empty">
              {loadingRows
                ? 'Loading submissions...'
                : searchQuery.trim()
                ? `No visitors matching "${searchQuery.trim()}".`
                : 'No visitor submissions recorded yet.'}
            </div>
          ) : (
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nickname</th>
                    <th>Phone Number</th>
                    <th>Submitted</th>
                    <th>Visitor ID</th>
                  </tr>
                </thead>
                <tbody>
                  {visitors.map((row) => (
                    <tr key={row.id}>
                      <td className="admin-cell-name">{row.nickname}</td>
                      <td>
                        {row.phone_number ? (
                          <span className="admin-phone-pill">
                            <Phone size={13} />
                            {row.phone_number}
                          </span>
                        ) : (
                          <span className="admin-muted">Not provided</span>
                        )}
                      </td>
                      <td className="admin-cell-date">
                        <CalendarClock size={14} />
                        <span>{formatDateTime(row.created_at)}</span>
                      </td>
                      <td className="admin-cell-id">{row.id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
