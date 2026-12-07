import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@medicare.com', pass: 'Admin@123' },
  { label: 'Doctor', email: 'doctor@medicare.com', pass: 'Doctor@123' },
  { label: 'Patient', email: 'patient@medicare.com', pass: 'Patient@123' },
  { label: 'Receptionist', email: 'receptionist@medicare.com', pass: 'Recep@123' }
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const submitLogin = async (loginEmail, loginPass) => {
    setError('');
    setLoading(true);
    try {
      const sessionUser = await login(loginEmail, loginPass);
      navigate(getDashboardPath(sessionUser.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitLogin(email, password);
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3 bg-light">
      <div className="mc-card p-4 p-md-5 w-100" style={{ maxWidth: 460 }}>
        <div className="text-center mb-4">
          <Link to="/" className="text-decoration-none d-inline-flex align-items-center gap-2 mb-2">
            <span className="rounded-3 p-2 text-white" style={{ backgroundColor: '#0d9488' }}>
              <i className="bi bi-heart-pulse-fill" />
            </span>
            <span className="fw-bold fs-4 text-dark">MediCare</span>
          </Link>
          <h4 className="fw-bold mb-1">Sign In to Your Portal</h4>
          <p className="text-muted small mb-0">Access appointments, medical records, and billing</p>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-medium small">Email Address</label>
            <input
              type="email"
              className="form-control"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@medicare.com"
            />
          </div>
          <div className="mb-3">
            <label className="form-label fw-medium small">Password</label>
            <input
              type="password"
              className="form-control"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>
          <button type="submit" className="btn mc-btn-primary w-100 py-2 fw-semibold" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 pt-3 border-top">
          <div className="text-muted small fw-medium mb-2">Quick Demo Login:</div>
          <div className="d-flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.label}
                type="button"
                className="btn btn-outline-secondary btn-sm flex-grow-1"
                disabled={loading}
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.pass);
                  submitLogin(acc.email, acc.pass);
                }}
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <div className="text-center mt-4 small">
          New patient? <Link to="/register" className="fw-semibold text-decoration-none">Create Patient Account</Link>
        </div>
      </div>
    </div>
  );
}
