import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="hh-footer mt-5 py-4">
      <div className="container">
        <div className="row align-items-center gy-3">
          <div className="col-md-6 d-flex align-items-center gap-2">
            <span className="hh-brand-icon" style={{ width: 28, height: 28, borderRadius: 8 }}>
              <Briefcase size={14} />
            </span>
            <div>
              <span className="fw-bold small">HireHub</span>
              <span className="text-muted small ms-2">
                Modern Tech Recruitment &amp; Talent Platform
              </span>
            </div>
          </div>
          <div className="col-md-6 d-flex justify-content-md-end gap-4 small">
            <Link to="/jobs" className="text-decoration-none text-muted">
              Browse Jobs
            </Link>
            <Link to="/login" className="text-decoration-none text-muted">
              Sign In
            </Link>
            <Link to="/register" className="text-decoration-none text-muted">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
