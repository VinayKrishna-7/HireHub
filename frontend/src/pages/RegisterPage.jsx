import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Building2, Lock, Mail, Phone, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../api/axiosClient';

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    role: 'JOB_SEEKER',
    companyName: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const created = await register(form);
      if (created.role === 'ROLE_RECRUITER') navigate('/recruiter/dashboard');
      else navigate('/seeker/dashboard');
    } catch (err) {
      setError(extractErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-6">
          <div className="hh-card p-4 p-md-5">
            <div className="text-center mb-4">
              <span className="hh-brand-icon mx-auto mb-3" style={{ width: 46, height: 46, borderRadius: 14 }}>
                <Briefcase size={22} />
              </span>
              <h3 className="fw-bold mb-1">Create your account</h3>
              <p className="text-muted small mb-0">Join HireHub as a Candidate or Recruiter</p>
            </div>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Select Account Type</label>
                <div className="row g-2">
                  <div className="col-6 d-grid">
                    <button
                      type="button"
                      className={`btn d-inline-flex align-items-center justify-content-center gap-2 ${
                        form.role === 'JOB_SEEKER' ? 'btn-primary' : 'btn-outline-secondary'
                      }`}
                      onClick={() => setForm((p) => ({ ...p, role: 'JOB_SEEKER' }))}
                    >
                      <User size={16} />
                      <span>Job Seeker</span>
                    </button>
                  </div>
                  <div className="col-6 d-grid">
                    <button
                      type="button"
                      className={`btn d-inline-flex align-items-center justify-content-center gap-2 ${
                        form.role === 'RECRUITER' ? 'btn-primary' : 'btn-outline-secondary'
                      }`}
                      onClick={() => setForm((p) => ({ ...p, role: 'RECRUITER' }))}
                    >
                      <Building2 size={16} />
                      <span>Recruiter</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Full Name</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <User size={16} />
                  </span>
                  <input
                    type="text"
                    name="fullName"
                    className="form-control"
                    required
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Email Address</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <Mail size={16} />
                  </span>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Password (min 6 chars)</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <Lock size={16} />
                    </span>
                    <input
                      type="password"
                      name="password"
                      className="form-control"
                      required
                      minLength={6}
                      value={form.password}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Phone</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <Phone size={16} />
                    </span>
                    <input
                      type="text"
                      name="phone"
                      className="form-control"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+91 9876543210"
                    />
                  </div>
                </div>
              </div>

              {form.role === 'RECRUITER' && (
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Company Name</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <Building2 size={16} />
                    </span>
                    <input
                      type="text"
                      name="companyName"
                      className="form-control"
                      required
                      value={form.companyName}
                      onChange={handleChange}
                      placeholder="e.g. Acme Cloud Tech"
                    />
                  </div>
                </div>
              )}

              <div className="d-grid mt-4">
                <button type="submit" className="btn btn-primary py-2" disabled={loading}>
                  {loading ? 'Creating account...' : 'Create Account'}
                </button>
              </div>
            </form>

            <p className="text-center small text-muted mt-4 mb-0">
              Already have an account?{' '}
              <Link to="/login" className="fw-semibold text-decoration-none">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
