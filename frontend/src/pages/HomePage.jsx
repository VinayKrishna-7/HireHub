import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Clock,
  IndianRupee,
  MapPin,
  Search,
  UserCheck
} from 'lucide-react';
import { jobsApi } from '../api/services';
import {
  formatCurrencyRange,
  formatDate,
  formatEmploymentType,
  getInitials
} from '../utils/formatters';

export default function HomePage() {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    jobsApi
      .search({ page: 0, size: 6 })
      .then((data) => setFeaturedJobs(data.content || []))
      .catch(() => {})
      .finally(() => setLoadingJobs(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="container py-4 py-md-5">
      <div className="hh-hero p-4 p-md-5 mb-5">
        <div className="row align-items-center g-4">
          <div className="col-lg-10">
            <h1 className="display-5 fw-bold mb-3">
              Find your next engineering role or build your hiring pipeline
            </h1>
            <p className="lead opacity-90 mb-4" style={{ maxWidth: '42rem' }}>
              Search open positions, apply with your resume, and manage interviews in one place.
            </p>

            <form onSubmit={handleSearch} className="hh-search-shell">
              <div className="row g-2 align-items-center">
                <div className="col-md-5">
                  <div className="hh-search-input-wrap">
                    <Search size={18} />
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Job title, skill, or company"
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="hh-search-input-wrap border-md-start">
                    <MapPin size={18} />
                    <input
                      type="text"
                      className="form-control"
                      placeholder="City or Remote"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-md-3 d-grid">
                  <button type="submit" className="btn btn-primary py-2">
                    Search Jobs
                  </button>
                </div>
              </div>
            </form>

            <div className="d-flex flex-wrap align-items-center gap-2 mt-3 small">
              <span className="opacity-75">Popular:</span>
              {['Java', 'Spring Boot', 'React', 'Remote', 'Internship'].map((tag) => (
                <Link
                  key={tag}
                  to={`/jobs?keyword=${encodeURIComponent(tag)}`}
                  className="badge rounded-pill bg-white bg-opacity-10 border border-white border-opacity-25 text-white text-decoration-none px-3 py-1 fw-medium"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-5">
        <div className="col-md-4">
          <div className="hh-card p-4 h-100">
            <span className="hh-icon-box hh-icon-box-primary mb-3">
              <UserCheck size={22} />
            </span>
            <h5 className="fw-bold mb-2">Candidate Profiles</h5>
            <p className="text-muted small mb-3">
              Highlight your experience, attach PDF resumes, filter roles by salary and stack, and
              follow your application status.
            </p>
            <Link
              to="/register"
              className="small fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
            >
              <span>Create Account</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div className="col-md-4">
          <div className="hh-card p-4 h-100">
            <span className="hh-icon-box hh-icon-box-success mb-3">
              <Building2 size={22} />
            </span>
            <h5 className="fw-bold mb-2">Recruiter Workspace</h5>
            <p className="text-muted small mb-3">
              Post openings, review applicants by role and stage, download resumes, and shortlist
              candidates efficiently.
            </p>
            <Link
              to="/register"
              className="small fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
            >
              <span>Post a Role</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div className="col-md-4">
          <div className="hh-card p-4 h-100">
            <span className="hh-icon-box hh-icon-box-info mb-3">
              <CalendarCheck size={22} />
            </span>
            <h5 className="fw-bold mb-2">Interview Scheduling</h5>
            <p className="text-muted small mb-3">
              Coordinate online or in-person interviews and keep applicants informed with real-time
              status updates.
            </p>
            <Link
              to="/jobs"
              className="small fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
            >
              <span>Browse Jobs</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h3 className="fw-bold mb-0">Open Positions</h3>
          <p className="text-muted small mb-0">Latest roles across engineering teams</p>
        </div>
        <Link
          to="/jobs"
          className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
        >
          <span>View All Jobs</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      {loadingJobs ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : featuredJobs.length === 0 ? (
        <div className="hh-card p-5 text-center text-muted">
          <p className="mb-3">No open roles available right now.</p>
          <Link to="/jobs" className="btn btn-primary btn-sm">
            Browse Job Board
          </Link>
        </div>
      ) : (
        <div className="row g-3">
          {featuredJobs.map((job) => (
            <div className="col-md-6 col-lg-4" key={job.id}>
              <div className="hh-card hh-card-hover p-4 h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                  <div className="d-flex align-items-center gap-3">
                    <span className="hh-company-avatar">{getInitials(job.companyName)}</span>
                    <div>
                      <h6 className="fw-bold mb-0">{job.title}</h6>
                      <div className="small text-muted">{job.companyName}</div>
                    </div>
                  </div>
                  <span className="hh-badge hh-badge-primary">
                    {formatEmploymentType(job.employmentType)}
                  </span>
                </div>

                <div className="d-flex flex-wrap gap-3 small text-muted mb-3">
                  <span className="d-inline-flex align-items-center gap-1">
                    <MapPin size={13} />
                    {job.location}
                  </span>
                  <span className="d-inline-flex align-items-center gap-1">
                    <Clock size={13} />
                    {job.minExperience}-{job.maxExperience} yrs
                  </span>
                </div>

                <p className="small text-muted mb-3 flex-grow-1">
                  {job.description?.slice(0, 100)}...
                </p>

                <div className="d-flex flex-wrap gap-1 mb-3">
                  {job.requiredSkills
                    ?.split(',')
                    .slice(0, 3)
                    .map((skill, idx) => (
                      <span key={idx} className="hh-skill-badge">
                        {skill.trim()}
                      </span>
                    ))}
                </div>

                <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                  <div>
                    <div className="small fw-semibold d-inline-flex align-items-center gap-1">
                      <IndianRupee size={13} />
                      {formatCurrencyRange(job.minSalary, job.maxSalary)}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                      Closes {formatDate(job.expirationDate)}
                    </div>
                  </div>
                  <Link to={`/jobs/${job.id}`} className="btn btn-primary btn-sm px-3">
                    Apply
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
