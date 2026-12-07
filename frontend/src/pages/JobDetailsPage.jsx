import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  IndianRupee,
  MapPin,
  Users
} from 'lucide-react';
import { applicationsApi, jobsApi, seekerApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../api/axiosClient';
import {
  formatCurrencyRange,
  formatDate,
  formatEmploymentType,
  getInitials,
  getStatusBadgeClass
} from '../utils/formatters';

export default function JobDetailsPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [existingApp, setExistingApp] = useState(null);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    jobsApi
      .getById(id)
      .then(setJob)
      .catch(() => setJob(null))
      .finally(() => setLoading(false));

    if (user?.role === 'ROLE_JOB_SEEKER') {
      seekerApi
        .getResumes()
        .then((list) => {
          setResumes(list);
          const primary = list.find((r) => r.primaryResume) || list[0];
          if (primary) setSelectedResumeId(String(primary.id));
        })
        .catch(() => {});

      applicationsApi
        .getMyApplications({ page: 0, size: 100 })
        .then((res) => {
          const found = (res.content || []).find((a) => String(a.jobId) === String(id));
          if (found) setExistingApp(found);
        })
        .catch(() => {});
    }
  }, [id, user]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setApplying(true);
    setFeedback({ type: '', text: '' });
    try {
      const created = await applicationsApi.apply({
        jobId: Number(id),
        resumeId: selectedResumeId ? Number(selectedResumeId) : null,
        coverLetter
      });
      setExistingApp(created);
      setFeedback({
        type: 'success',
        text: 'Application submitted successfully! Track it in Applications.'
      });
      setCoverLetter('');
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err) });
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container py-5">
        <div className="hh-card p-5 text-center">
          <h4>Job posting not found</h4>
          <Link to="/jobs" className="btn btn-primary mt-2">
            Back to Jobs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4 py-md-5">
      <Link
        to="/jobs"
        className="btn btn-link text-decoration-none ps-0 mb-3 d-inline-flex align-items-center gap-1"
      >
        <ArrowLeft size={16} />
        <span>Back to Job Listings</span>
      </Link>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="hh-card p-4 p-md-5">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
              <div className="d-flex align-items-start gap-3">
                <span className="hh-company-avatar" style={{ width: 54, height: 54, fontSize: '1.1rem' }}>
                  {getInitials(job.companyName)}
                </span>
                <div>
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    <span className={getStatusBadgeClass(job.status)}>{job.status}</span>
                    <span className="hh-badge hh-badge-primary">
                      {formatEmploymentType(job.employmentType)}
                    </span>
                    <span className="hh-badge hh-badge-neutral">{job.category}</span>
                  </div>
                  <h2 className="fw-bold mb-1">{job.title}</h2>
                  <div className="d-flex flex-wrap gap-3 small text-muted">
                    <span className="d-inline-flex align-items-center gap-1">
                      <Building2 size={14} />
                      {job.companyName}
                    </span>
                    <span className="d-inline-flex align-items-center gap-1">
                      <MapPin size={14} />
                      {job.location}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-md-end">
                <div className="fw-bold text-primary d-inline-flex align-items-center gap-1">
                  <IndianRupee size={15} />
                  {formatCurrencyRange(job.minSalary, job.maxSalary)}
                </div>
                <div className="small text-muted">
                  Experience: {job.minExperience}-{job.maxExperience} years
                </div>
              </div>
            </div>

            <hr />

            <h5 className="fw-bold mb-2">Role Overview</h5>
            <p className="text-muted mb-4" style={{ whiteSpace: 'pre-line', lineHeight: 1.7 }}>
              {job.description}
            </p>

            <h5 className="fw-bold mb-3">Required Skills</h5>
            <div className="d-flex flex-wrap gap-2 mb-4">
              {job.requiredSkills?.split(',').map((skill, idx) => (
                <span key={idx} className="hh-skill-badge px-3 py-2">
                  {skill.trim()}
                </span>
              ))}
            </div>

            <div
              className="rounded-3 p-3 small text-muted d-flex flex-wrap gap-4 border"
              style={{ backgroundColor: 'var(--hh-surface-subtle)' }}
            >
              <span className="d-inline-flex align-items-center gap-1">
                <Calendar size={14} />
                Posted: {formatDate(job.createdAt)}
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <Clock size={14} />
                Expires: {formatDate(job.expirationDate)}
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <Users size={14} />
                Applicants: {job.applicantCount}
              </span>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="hh-card p-4 mb-4">
            <h5 className="fw-bold mb-3">Apply for this Role</h5>

            {feedback.text && (
              <div className={`alert alert-${feedback.type} py-2 small`}>{feedback.text}</div>
            )}

            {!isAuthenticated ? (
              <div>
                <p className="small text-muted">
                  Sign in as a Job Seeker to apply with your profile and PDF resume.
                </p>
                <Link to="/login" className="btn btn-primary w-100">
                  Sign In to Apply
                </Link>
              </div>
            ) : user?.role !== 'ROLE_JOB_SEEKER' ? (
              <p className="small text-muted mb-0">
                Logged in as <strong>{user?.role}</strong>. Only Job Seekers can submit
                applications.
              </p>
            ) : existingApp ? (
              <div>
                <div className="alert alert-info py-2 small">
                  You already applied for this role. Current status:{' '}
                  <strong>{existingApp.status}</strong>
                </div>
                <Link to="/seeker/applications" className="btn btn-outline-primary btn-sm w-100">
                  Track Application
                </Link>
              </div>
            ) : job.status !== 'OPEN' ||
              new Date(job.expirationDate) < new Date().setHours(0, 0, 0, 0) ? (
              <div className="alert alert-secondary py-2 small mb-0">
                This job posting is closed or expired and is no longer accepting applications.
              </div>
            ) : (
              <form onSubmit={handleApply}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Attach Resume (PDF)</label>
                  {resumes.length === 0 ? (
                    <div className="alert alert-warning py-2 small">
                      No resume uploaded yet.{' '}
                      <Link to="/seeker/profile" className="fw-semibold">
                        Upload PDF resume
                      </Link>{' '}
                      or apply with profile only.
                    </div>
                  ) : (
                    <select
                      className="form-select form-select-sm"
                      value={selectedResumeId}
                      onChange={(e) => setSelectedResumeId(e.target.value)}
                    >
                      {resumes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.fileName} {r.primaryResume ? '(Primary)' : ''}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Cover Letter (Optional)</label>
                  <textarea
                    rows="4"
                    className="form-control form-control-sm"
                    placeholder="Briefly highlight why you are a strong fit..."
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2"
                  disabled={applying}
                >
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </form>
            )}
          </div>

          <div className="hh-card p-4">
            <h6 className="fw-bold mb-2">About {job.companyName}</h6>
            <p className="small text-muted mb-1 d-flex align-items-center gap-2">
              <Building2 size={14} />
              <span>{job.companyIndustry || 'Technology'}</span>
            </p>
            <p className="small text-muted mb-2 d-flex align-items-center gap-2">
              <MapPin size={14} />
              <span>{job.companyLocation || job.location}</span>
            </p>
            {job.companyWebsite && (
              <a
                href={job.companyWebsite}
                target="_blank"
                rel="noreferrer"
                className="small text-decoration-none d-inline-flex align-items-center gap-1 fw-medium"
              >
                <span>Visit Company Website</span>
                <ExternalLink size={13} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
