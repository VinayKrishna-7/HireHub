import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  CalendarPlus,
  Download,
  Pencil,
  PlusCircle,
  Trash2,
  Users,
  X
} from 'lucide-react';
import { recruiterApi } from '../api/services';
import { extractErrorMessage } from '../api/axiosClient';
import {
  formatDate,
  formatDateTime,
  getInitials,
  getStatusBadgeClass,
  triggerBlobDownload
} from '../utils/formatters';
import NotificationPanel from '../components/NotificationPanel';

export default function RecruiterDashboardPage() {
  const [tab, setTab] = useState('jobs');
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [filterJobId, setFilterJobId] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });

  const [profileForm, setProfileForm] = useState({
    designation: '',
    department: '',
    phone: '',
    companyName: '',
    companyIndustry: '',
    companyWebsite: '',
    companyLocation: '',
    companySize: '',
    companyDescription: ''
  });

  const [interviewTarget, setInterviewTarget] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    scheduledAt: '',
    interviewMode: 'ONLINE',
    meetingLinkOrLocation: '',
    interviewerName: '',
    notes: ''
  });

  const loadAll = async () => {
    try {
      const [prof, jobsPage, apps, ivs] = await Promise.all([
        recruiterApi.getProfile(),
        recruiterApi.getMyJobs({ page: 0, size: 50 }),
        recruiterApi.getAllApplicants(),
        recruiterApi.getMyInterviews()
      ]);
      setProfile(prof);
      setProfileForm({
        designation: prof.designation || '',
        department: prof.department || '',
        phone: prof.phone || '',
        companyName: prof.companyName || '',
        companyIndustry: prof.companyIndustry || '',
        companyWebsite: prof.companyWebsite || '',
        companyLocation: prof.companyLocation || '',
        companySize: prof.companySize || '',
        companyDescription: prof.companyDescription || ''
      });
      setJobs(jobsPage.content || []);
      setApplicants(apps || []);
      setInterviews(ivs || []);
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this job posting?')) return;
    try {
      await recruiterApi.deleteJob(jobId);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      setMsg({ type: 'success', text: 'Job deleted.' });
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleStatusUpdate = async (appId, status) => {
    try {
      const updated = await recruiterApi.updateApplicationStatus(appId, { status });
      setApplicants((prev) => prev.map((a) => (a.id === appId ? updated : a)));
      setMsg({ type: 'success', text: `Application marked as ${status}.` });
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleDownloadResume = async (resumeId, fileName) => {
    try {
      const res = await recruiterApi.downloadCandidateResume(resumeId);
      triggerBlobDownload(res.data, fileName);
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    if (!interviewTarget) return;
    try {
      await recruiterApi.scheduleInterview({
        applicationId: interviewTarget.id,
        ...interviewForm
      });
      setInterviewTarget(null);
      setInterviewForm({
        scheduledAt: '',
        interviewMode: 'ONLINE',
        meetingLinkOrLocation: '',
        interviewerName: '',
        notes: ''
      });
      await loadAll();
      setMsg({ type: 'success', text: 'Interview scheduled and candidate notified.' });
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const updated = await recruiterApi.updateProfile(profileForm);
      setProfile(updated);
      setMsg({ type: 'success', text: 'Recruiter & company profile saved.' });
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const filteredApplicants = applicants.filter((a) => {
    if (filterJobId && String(a.jobId) !== filterJobId) return false;
    if (filterStatus && a.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="container py-4 py-md-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1">Recruiter Hub</h2>
          <p className="text-muted small mb-0 d-flex align-items-center gap-2">
            <span>{profile?.companyName || 'Complete your company profile'}</span>
            <span>&bull;</span>
            {profile?.verified ? (
              <span className="hh-badge hh-badge-success">Verified Recruiter</span>
            ) : (
              <span className="hh-badge hh-badge-warning">Pending Verification</span>
            )}
          </p>
        </div>
        <Link
          to="/recruiter/jobs/new"
          className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1 px-3"
        >
          <PlusCircle size={15} />
          <span>Post New Job</span>
        </Link>
      </div>

      {msg.text && <div className={`alert alert-${msg.type} py-2 small`}>{msg.text}</div>}

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="hh-card p-3 p-md-4 d-flex align-items-center gap-3">
            <span className="hh-icon-box hh-icon-box-primary">
              <Briefcase size={20} />
            </span>
            <div>
              <div className="text-muted small">Posted Jobs</div>
              <div className="fs-3 fw-bold lh-1 mt-1">{jobs.length}</div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="hh-card p-3 p-md-4 d-flex align-items-center gap-3">
            <span className="hh-icon-box hh-icon-box-info">
              <Users size={20} />
            </span>
            <div>
              <div className="text-muted small">Total Applicants</div>
              <div className="fs-3 fw-bold lh-1 mt-1">{applicants.length}</div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="hh-card p-3 p-md-4 d-flex align-items-center gap-3">
            <span className="hh-icon-box hh-icon-box-success">
              <Calendar size={20} />
            </span>
            <div>
              <div className="text-muted small">Scheduled Interviews</div>
              <div className="fs-3 fw-bold lh-1 mt-1">{interviews.length}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <div className="hh-tab-bar">
          <button
            className={`hh-tab-btn ${tab === 'jobs' ? 'active' : ''}`}
            onClick={() => setTab('jobs')}
          >
            My Jobs ({jobs.length})
          </button>
          <button
            className={`hh-tab-btn ${tab === 'applicants' ? 'active' : ''}`}
            onClick={() => setTab('applicants')}
          >
            Applicants ({applicants.length})
          </button>
          <button
            className={`hh-tab-btn ${tab === 'interviews' ? 'active' : ''}`}
            onClick={() => setTab('interviews')}
          >
            Interviews ({interviews.length})
          </button>
          <button
            className={`hh-tab-btn ${tab === 'profile' ? 'active' : ''}`}
            onClick={() => setTab('profile')}
          >
            Company Profile
          </button>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          {tab === 'jobs' && (
            <div className="hh-card p-4">
              <h5 className="fw-bold mb-3">Your Job Postings</h5>
              {jobs.length === 0 ? (
                <p className="text-muted small mb-0">No jobs posted yet.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 small">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Location</th>
                        <th>Status</th>
                        <th>Applicants</th>
                        <th>Expires</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.map((job) => (
                        <tr key={job.id}>
                          <td className="fw-semibold">{job.title}</td>
                          <td>{job.location}</td>
                          <td>
                            <span className={getStatusBadgeClass(job.status)}>{job.status}</span>
                          </td>
                          <td>{job.applicantCount}</td>
                          <td>{formatDate(job.expirationDate)}</td>
                          <td>
                            <div className="d-flex gap-1">
                              <Link
                                to={`/recruiter/jobs/${job.id}/edit`}
                                className="hh-icon-btn text-decoration-none"
                                title="Edit job"
                              >
                                <Pencil size={14} />
                              </Link>
                              <button
                                className="hh-icon-btn text-danger"
                                onClick={() => handleDeleteJob(job.id)}
                                title="Delete job"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'applicants' && (
            <div className="hh-card p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h5 className="fw-bold mb-0">Candidate Applications</h5>
                <div className="d-flex flex-wrap gap-2">
                  <select
                    className="form-select form-select-sm"
                    style={{ width: 'auto' }}
                    value={filterJobId}
                    onChange={(e) => setFilterJobId(e.target.value)}
                  >
                    <option value="">All Jobs</option>
                    {jobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title}
                      </option>
                    ))}
                  </select>
                  <select
                    className="form-select form-select-sm"
                    style={{ width: 'auto' }}
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <option value="">All Statuses</option>
                    <option value="APPLIED">APPLIED</option>
                    <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                    <option value="SHORTLISTED">SHORTLISTED</option>
                    <option value="INTERVIEW_SCHEDULED">INTERVIEW_SCHEDULED</option>
                    <option value="OFFERED">OFFERED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
              </div>
              {filteredApplicants.length === 0 ? (
                <p className="text-muted small mb-0">No matching candidate applications.</p>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {filteredApplicants.map((app) => (
                    <div
                      key={app.id}
                      className="border rounded-3 p-3"
                      style={{ backgroundColor: 'var(--hh-surface-subtle)' }}
                    >
                      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                        <div className="d-flex align-items-start gap-3">
                          <span className="hh-company-avatar">{getInitials(app.candidateName)}</span>
                          <div>
                            <h6 className="fw-bold mb-0">{app.candidateName}</h6>
                            <div className="small text-muted">
                              {app.candidateEmail} &bull; Applied for <strong>{app.jobTitle}</strong>
                            </div>
                            <div className="small text-muted mt-1">
                              {app.candidateHeadline || 'Developer'} &bull; Exp:{' '}
                              {app.candidateExperienceYears ?? 0} yrs
                            </div>
                            {app.candidateSkills && (
                              <div className="small text-muted mt-1">
                                <strong>Skills:</strong> {app.candidateSkills}
                              </div>
                            )}
                          </div>
                        </div>
                        <span className={getStatusBadgeClass(app.status)}>{app.status}</span>
                      </div>

                      {app.coverLetter && (
                        <p className="small bg-body p-2 px-3 rounded mt-2 mb-2 border">
                          {app.coverLetter}
                        </p>
                      )}

                      <div className="d-flex flex-wrap gap-2 mt-3">
                        {app.resumeId && (
                          <button
                            className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                            onClick={() => handleDownloadResume(app.resumeId, app.resumeFileName)}
                          >
                            <Download size={13} />
                            <span>Resume</span>
                          </button>
                        )}
                        {app.status !== 'WITHDRAWN' && (
                          <>
                            <button
                              className="btn btn-outline-info btn-sm"
                              onClick={() => handleStatusUpdate(app.id, 'UNDER_REVIEW')}
                            >
                              Review
                            </button>
                            <button
                              className="btn btn-outline-success btn-sm"
                              onClick={() => handleStatusUpdate(app.id, 'SHORTLISTED')}
                            >
                              Shortlist
                            </button>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => handleStatusUpdate(app.id, 'OFFERED')}
                            >
                              Offer
                            </button>
                            <button
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => handleStatusUpdate(app.id, 'REJECTED')}
                            >
                              Reject
                            </button>
                            {app.status !== 'REJECTED' && (
                              <button
                                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                                onClick={() => setInterviewTarget(app)}
                              >
                                <CalendarPlus size={13} />
                                <span>Schedule Interview</span>
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'interviews' && (
            <div className="hh-card p-4">
              <h5 className="fw-bold mb-3">Scheduled Interviews</h5>
              {interviews.length === 0 ? (
                <p className="text-muted small mb-0">No interviews scheduled yet.</p>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {interviews.map((iv) => (
                    <div
                      key={iv.id}
                      className="p-3 rounded-3 border"
                      style={{ backgroundColor: 'var(--hh-surface-subtle)' }}
                    >
                      <div className="fw-bold small">
                        {iv.candidateName} &mdash; {iv.jobTitle}
                      </div>
                      <div className="small text-muted mt-1">
                        {formatDateTime(iv.scheduledAt)} &bull; {iv.interviewMode} &bull;{' '}
                        <code>{iv.meetingLinkOrLocation}</code>
                      </div>
                      {iv.interviewerName && (
                        <div className="small text-muted mt-1">
                          Interviewer: {iv.interviewerName}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="hh-card p-4">
              <h5 className="fw-bold mb-3">Recruiter &amp; Company Profile</h5>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Designation</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={profileForm.designation}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, designation: e.target.value }))
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Department</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={profileForm.department}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, department: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Company Name *</label>
                  <input
                    type="text"
                    required
                    className="form-control form-control-sm"
                    value={profileForm.companyName}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, companyName: e.target.value }))
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Industry</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={profileForm.companyIndustry}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, companyIndustry: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Company Location</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={profileForm.companyLocation}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, companyLocation: e.target.value }))
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Website</label>
                  <input
                    type="url"
                    className="form-control form-control-sm"
                    value={profileForm.companyWebsite}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, companyWebsite: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Company Description</label>
                <textarea
                  rows="3"
                  className="form-control form-control-sm"
                  value={profileForm.companyDescription}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, companyDescription: e.target.value }))
                  }
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm px-3">
                Save Company Profile
              </button>
            </form>
          )}
        </div>

        <div className="col-lg-4">
          {interviewTarget && (
            <div className="hh-card p-3 p-md-4 mb-4 border-primary">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0">
                  Schedule Interview: {interviewTarget.candidateName}
                </h6>
                <button
                  type="button"
                  className="hh-icon-btn"
                  style={{ width: 28, height: 28 }}
                  onClick={() => setInterviewTarget(null)}
                >
                  <X size={14} />
                </button>
              </div>
              <form onSubmit={handleScheduleInterview}>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Date &amp; Time *</label>
                  <input
                    type="datetime-local"
                    min={new Date().toISOString().slice(0, 16)}
                    required
                    className="form-control form-control-sm"
                    value={interviewForm.scheduledAt}
                    onChange={(e) =>
                      setInterviewForm((p) => ({ ...p, scheduledAt: e.target.value }))
                    }
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Mode</label>
                  <select
                    className="form-select form-select-sm"
                    value={interviewForm.interviewMode}
                    onChange={(e) =>
                      setInterviewForm((p) => ({ ...p, interviewMode: e.target.value }))
                    }
                  >
                    <option value="ONLINE">Online</option>
                    <option value="IN_PERSON">In Person</option>
                    <option value="PHONE">Phone</option>
                  </select>
                </div>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Meeting Link / Address *</label>
                  <input
                    type="text"
                    required
                    className="form-control form-control-sm"
                    placeholder="https://meet.google.com/..."
                    value={interviewForm.meetingLinkOrLocation}
                    onChange={(e) =>
                      setInterviewForm((p) => ({ ...p, meetingLinkOrLocation: e.target.value }))
                    }
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Interviewer Name</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={interviewForm.interviewerName}
                    onChange={(e) =>
                      setInterviewForm((p) => ({ ...p, interviewerName: e.target.value }))
                    }
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Notes</label>
                  <textarea
                    rows="2"
                    className="form-control form-control-sm"
                    value={interviewForm.notes}
                    onChange={(e) =>
                      setInterviewForm((p) => ({ ...p, notes: e.target.value }))
                    }
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm w-100">
                  Confirm Interview
                </button>
              </form>
            </div>
          )}

          <NotificationPanel />
        </div>
      </div>
    </div>
  );
}
