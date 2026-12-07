import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Clock, MapPin } from 'lucide-react';
import { applicationsApi } from '../api/services';
import { extractErrorMessage } from '../api/axiosClient';
import { formatDateTime, getInitials, getStatusBadgeClass } from '../utils/formatters';

export default function SeekerApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadApplications = async () => {
    setLoading(true);
    try {
      const data = await applicationsApi.getMyApplications({ page: 0, size: 30 });
      setApplications(data.content || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const handleWithdraw = async (id) => {
    try {
      const updated = await applicationsApi.withdraw(id);
      setApplications((prev) => prev.map((a) => (a.id === id ? updated : a)));
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="container py-4 py-md-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Application Tracking</h2>
          <p className="text-muted small mb-0">
            Track status updates, recruiter feedback, and scheduled interviews
          </p>
        </div>
        <Link to="/jobs" className="btn btn-primary btn-sm px-3">
          Browse More Jobs
        </Link>
      </div>

      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : applications.length === 0 ? (
        <div className="hh-card p-5 text-center text-muted">
          <h5 className="fw-bold">No applications submitted yet</h5>
          <Link to="/jobs" className="btn btn-primary btn-sm mt-2">
            Explore Open Roles
          </Link>
        </div>
      ) : (
        <div className="row g-3">
          {applications.map((app) => (
            <div className="col-12" key={app.id}>
              <div className="hh-card p-4">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-start gap-3">
                  <div className="d-flex align-items-start gap-3">
                    <span className="hh-company-avatar">{getInitials(app.companyName)}</span>
                    <div>
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                        <Link
                          to={`/jobs/${app.jobId}`}
                          className="h5 fw-bold text-decoration-none mb-0"
                        >
                          {app.jobTitle}
                        </Link>
                        <span className={getStatusBadgeClass(app.status)}>{app.status}</span>
                      </div>
                      <div className="small text-muted d-flex flex-wrap gap-3">
                        <span>{app.companyName}</span>
                        <span className="d-inline-flex align-items-center gap-1">
                          <MapPin size={13} />
                          {app.jobLocation}
                        </span>
                        <span className="d-inline-flex align-items-center gap-1">
                          <Clock size={13} />
                          Applied {formatDateTime(app.appliedAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {app.status !== 'WITHDRAWN' && app.status !== 'REJECTED' && (
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleWithdraw(app.id)}
                    >
                      Withdraw
                    </button>
                  )}
                </div>

                {app.statusHistory && (
                  <div
                    className="rounded-3 p-2 px-3 small mt-3 mb-2 border"
                    style={{ backgroundColor: 'var(--hh-surface-subtle)' }}
                  >
                    <strong>Timeline:</strong> {app.statusHistory}
                  </div>
                )}

                {app.recruiterNotes && (
                  <p className="small text-muted mb-2">
                    <strong>Recruiter Notes:</strong> {app.recruiterNotes}
                  </p>
                )}

                {app.interviews && app.interviews.length > 0 && (
                  <div className="border-top pt-3 mt-3">
                    <div className="fw-semibold small text-primary mb-2 d-flex align-items-center gap-1">
                      <CalendarCheck size={15} />
                      <span>Scheduled Interviews</span>
                    </div>
                    {app.interviews.map((iv) => (
                      <div
                        key={iv.id}
                        className="small rounded-3 p-2 px-3 mb-1 border border-warning border-opacity-50"
                        style={{ background: 'rgba(245, 158, 11, 0.1)' }}
                      >
                        <strong>{formatDateTime(iv.scheduledAt)}</strong> &bull; {iv.interviewMode}{' '}
                        &bull; Link/Location: <code>{iv.meetingLinkOrLocation}</code>
                        {iv.interviewerName && <> &bull; Interviewer: {iv.interviewerName}</>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
