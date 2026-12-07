import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../api/axiosClient';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedIn = await login({ email, password });
      if (loggedIn.role === 'ROLE_ADMIN') navigate('/admin/dashboard');
      else if (loggedIn.role === 'ROLE_RECRUITER') navigate('/recruiter/dashboard');
      else navigate('/seeker/dashboard');
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid credentials'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="hh-card p-4 p-md-5">
            <div className="text-center mb-4">
              <span
                className="hh-brand-icon mx-auto mb-3"
                style={{ width: 46, height: 46, borderRadius: 14 }}
              >
                <Briefcase size={22} />
              </span>
              <h3 className="fw-bold mb-1">Sign in to HireHub</h3>
              <p className="text-muted small mb-0">Enter your account credentials to continue</p>
            </div>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Email Address</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <Mail size={16} />
                  </span>
                  <input
                    type="email"
                    className="form-control"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="mb-2">
                <label className="form-label small fw-semibold">Password</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <Lock size={16} />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-control"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary border"
                    style={{ borderColor: 'var(--hh-border)' }}
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="text-end mb-4">
                <Link to="/forgot-password" className="small text-decoration-none fw-medium">
                  Forgot password?
                </Link>
              </div>

              <div className="d-grid">
                <button type="submit" className="btn btn-primary py-2" disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </div>
            </form>

            <p className="text-center small text-muted mt-4 mb-0">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="fw-semibold text-decoration-none">
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
