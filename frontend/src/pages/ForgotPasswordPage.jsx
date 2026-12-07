import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Lock, Mail } from 'lucide-react';
import { authApi } from '../api/services';
import { extractErrorMessage } from '../api/axiosClient';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleRequestToken = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await authApi.forgotPassword({ email });
      const generated = res?.data?.resetToken || '';
      setToken(generated);
      setMessage('Reset token generated! Enter your new password below.');
      setStep(2);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await authApi.resetPassword({ token, newPassword });
      setMessage('Password reset successfully! You can now sign in.');
      setStep(3);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="hh-card p-4 p-md-5">
            <div className="text-center mb-4">
              <span className="hh-icon-box hh-icon-box-primary mx-auto mb-3">
                <KeyRound size={22} />
              </span>
              <h3 className="fw-bold mb-1">Reset Password</h3>
              <p className="text-muted small mb-0">Recover access to your HireHub account</p>
            </div>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}
            {message && <div className="alert alert-success py-2 small">{message}</div>}

            {step === 1 && (
              <form onSubmit={handleRequestToken}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Registered Email</label>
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
                <div className="d-grid">
                  <button type="submit" className="btn btn-primary py-2">
                    Send Reset Token
                  </button>
                </div>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleReset}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Reset Token</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">New Password</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <Lock size={16} />
                    </span>
                    <input
                      type="password"
                      className="form-control"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                </div>
                <div className="d-grid">
                  <button type="submit" className="btn btn-primary py-2">
                    Update Password
                  </button>
                </div>
              </form>
            )}

            {step === 3 && (
              <div className="d-grid">
                <Link to="/login" className="btn btn-primary py-2">
                  Return to Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
