import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CheckCircle2, FileText, Search, UserCog } from 'lucide-react';
import { applicationsApi, seekerApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import NotificationPanel from '../components/NotificationPanel';
import { formatDate, getStatusBadgeClass } from '../utils/formatters';

export default function SeekerDashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [totalApps, setTotalApps] = useState(0);

  useEffect(() => {
    seekerApi.getProfile().then(setProfile).catch(() => {});
    applicationsApi
      .getMyApplications({ page: 0, size: 5 })
      .then((res) => {
        setApplications(res.content || []);
        setTotalApps(res.totalElements || 0);
      })
      .catch(() => {});
  }, []);

  const shortlistedCount = applications.filter(
    (a) => a.status === 'SHORTLISTED' || a.status === 'INTERVIEW_SCHEDULED'
  ).length;

  return (
    <div className="container py-4 py-md-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1">Welcome back, {user?.fullName}</h2>
          <p className="text-muted small mb-0">
            {profile?.headline || 'Complete your profile and upload a PDF resume to stand out.'}
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link
            to="/jobs"
            className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1 px-3"
          >
            <Search size={14} />
            <span>Find Jobs</span>
          </Link>
          <Link
            to="/seeker/profile"
            className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1 px-3"
          >
            <UserCog size={14} />
            <span>Edit Profile</span>
          </Link>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="hh-card p-3 p-md-4 d-flex align-items-center gap-3">
            <span className="hh-icon-box hh-icon-box-primary">
              <Briefcase size={20} />
            </span>
            <div>
              <div className="text-muted small">Total Applications</div>
              <div className="fs-3 fw-bold lh-1 mt-1">{totalApps}</div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="hh-card p-3 p-md-4 d-flex align-items-center gap-3">
            <span className="hh-icon-box hh-icon-box-success">
              <CheckCircle2 size={20} />
            </span>
            <div>
              <div className="text-muted small">Shortlisted / Interviews</div>
              <div className="fs-3 fw-bold lh-1 mt-1">{shortlistedCount}</div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="hh-card p-3 p-md-4 d-flex align-items-center gap-3">
            <span className="hh-icon-box hh-icon-box-info">
              <FileText size={20} />
            </span>
            <div>
              <div className="text-muted small">Uploaded Resumes</div>
              <div className="fs-3 fw-bold lh-1 mt-1">{profile?.resumes?.length || 0}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="hh-card p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Recent Applications</h5>
              <Link to="/seeker/applications" className="small text-decoration-none fw-semibold">
                View all &amp; track
              </Link>
            </div>

            {applications.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <p className="mb-3">You haven&apos;t applied to any jobs yet.</p>
                <Link to="/jobs" className="btn btn-sm btn-primary">
                  Explore Open Roles
                </Link>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Role</th>
                      <th>Company</th>
                      <th>Applied</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody className="small">
                    {applications.map((app) => (
                      <tr key={app.id}>
                        <td>
                          <Link to={`/jobs/${app.jobId}`} className="fw-semibold text-decoration-none">
                            {app.jobTitle}
                          </Link>
                        </td>
                        <td>{app.companyName}</td>
                        <td>{formatDate(app.appliedAt)}</td>
                        <td>
                          <span className={getStatusBadgeClass(app.status)}>{app.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-4">
          <NotificationPanel />
        </div>
      </div>
    </div>
  );
}
