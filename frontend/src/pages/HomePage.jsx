import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  FileText,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

export default function HomePage() {
  const [feedback, setFeedback] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    try {
      const existing = JSON.parse(localStorage.getItem('hirehub_feedback') || '[]');
      existing.push({ ...feedback, submittedAt: new Date().toISOString() });
      localStorage.setItem('hirehub_feedback', JSON.stringify(existing));
    } catch {
      // ignore storage errors
    }
    setSubmitted(true);
    setFeedback({ name: '', email: '', message: '' });
  };

  return (
    <div className="container py-5">
      {/* Minimal Hero */}
      <section className="hh-hero p-4 p-md-5 mb-5">
        <div className="row justify-content-center text-center py-3 py-md-4">
          <div className="col-lg-8">
            <h1 className="display-5 fw-bold mb-3">
              A focused recruitment platform for candidates and hiring teams
            </h1>
            <p className="lead opacity-90 mb-4 mx-auto" style={{ maxWidth: '38rem' }}>
              HireHub brings job discovery, PDF resume management, application tracking, and
              interview scheduling together in one clean workspace.
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-3">
              <Link
                to="/jobs"
                className="btn btn-light text-primary fw-semibold px-4 py-2 d-inline-flex align-items-center gap-2"
              >
                <Search size={17} />
                <span>Browse Jobs</span>
              </Link>
              <Link
                to="/register"
                className="btn btn-outline-light fw-semibold px-4 py-2 d-inline-flex align-items-center gap-2"
              >
                <span>Get Started</span>
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About / How It Works */}
      <section className="mb-5">
        <div className="text-center mb-4">
          <h2 className="fw-bold mb-2">Built for Every Stage of Hiring</h2>
          <p className="text-muted mx-auto mb-0" style={{ maxWidth: '36rem' }}>
            Dedicated dashboards and tools tailored for Job Seekers, Recruiters, and Platform
            Administrators.
          </p>
        </div>

        <div className="row g-4">
          <div className="col-md-4">
            <div className="hh-card p-4 h-100">
              <span className="hh-icon-box hh-icon-box-primary mb-3">
                <UserCheck size={20} />
              </span>
              <h5 className="fw-bold mb-2">Candidate Profiles</h5>
              <p className="text-muted small mb-0">
                Build a structured profile with your skills, experience, and links so recruiters
                can evaluate your fit quickly.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="hh-card p-4 h-100">
              <span className="hh-icon-box hh-icon-box-info mb-3">
                <FileText size={20} />
              </span>
              <h5 className="fw-bold mb-2">PDF Resume Vault</h5>
              <p className="text-muted small mb-0">
                Upload and manage multiple PDF resumes, set a primary version, and attach it when
                applying to openings.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="hh-card p-4 h-100">
              <span className="hh-icon-box hh-icon-box-success mb-3">
                <Search size={20} />
              </span>
              <h5 className="fw-bold mb-2">Targeted Job Search</h5>
              <p className="text-muted small mb-0">
                Filter openings by keyword, location, category, salary range, experience level, and
                required skills.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="hh-card p-4 h-100">
              <span className="hh-icon-box hh-icon-box-warning mb-3">
                <Building2 size={20} />
              </span>
              <h5 className="fw-bold mb-2">Recruiter Workspace</h5>
              <p className="text-muted small mb-0">
                Post and manage openings, filter applicants by role or stage, download resumes, and
                update application statuses.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="hh-card p-4 h-100">
              <span className="hh-icon-box hh-icon-box-primary mb-3">
                <CalendarCheck size={20} />
              </span>
              <h5 className="fw-bold mb-2">Interview Scheduling</h5>
              <p className="text-muted small mb-0">
                Schedule online, phone, or in-person interviews and keep candidates notified with a
                clear application timeline.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="hh-card p-4 h-100">
              <span className="hh-icon-box hh-icon-box-success mb-3">
                <ShieldCheck size={20} />
              </span>
              <h5 className="fw-bold mb-2">Role-Based Control</h5>
              <p className="text-muted small mb-0">
                Secure authentication with dedicated access for candidates, verified recruiters,
                and platform administrators.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Simple Feedback Form */}
      <section className="row justify-content-center pt-2">
        <div className="col-lg-7">
          <div className="hh-card p-4 p-md-5">
            <div className="d-flex align-items-center gap-3 mb-3">
              <span className="hh-icon-box hh-icon-box-primary">
                <MessageSquare size={20} />
              </span>
              <div>
                <h4 className="fw-bold mb-0">Share Your Feedback</h4>
                <p className="text-muted small mb-0">
                  Have a suggestion or spotted something we can improve? Let us know.
                </p>
              </div>
            </div>

            {submitted && (
              <div className="alert alert-success py-2 small d-flex align-items-center gap-2">
                <CheckCircle2 size={16} />
                <span>Thank you! Your feedback has been recorded.</span>
              </div>
            )}

            <form onSubmit={handleFeedbackSubmit}>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Name</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="Your name"
                    value={feedback.name}
                    onChange={(e) => {
                      setSubmitted(false);
                      setFeedback((prev) => ({ ...prev, name: e.target.value }));
                    }}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    placeholder="you@example.com"
                    value={feedback.email}
                    onChange={(e) => {
                      setSubmitted(false);
                      setFeedback((prev) => ({ ...prev, email: e.target.value }));
                    }}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Message</label>
                <textarea
                  rows="3"
                  className="form-control"
                  required
                  placeholder="Write your feedback here..."
                  value={feedback.message}
                  onChange={(e) => {
                    setSubmitted(false);
                    setFeedback((prev) => ({ ...prev, message: e.target.value }));
                  }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary px-4 d-inline-flex align-items-center gap-2"
              >
                <Send size={15} />
                <span>Submit Feedback</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
