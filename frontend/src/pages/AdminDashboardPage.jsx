import React, { useEffect, useState } from 'react';
import { Briefcase, Calendar, FileCheck2, Search, Trash2, Users } from 'lucide-react';
import { adminApi } from '../api/services';
import { extractErrorMessage } from '../api/axiosClient';
import { formatDate, getStatusBadgeClass } from '../utils/formatters';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [tab, setTab] = useState('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });

  const loadData = async () => {
    try {
      const [s, u, j] = await Promise.all([
        adminApi.getStats(),
        adminApi.getUsers(),
        adminApi.getAllJobs()
      ]);
      setStats(s);
      setUsers(u);
      setJobs(j);
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleUser = async (userId) => {
    try {
      const updated = await adminApi.toggleUserActive(userId);
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleToggleVerify = async (userId) => {
    try {
      const updated = await adminApi.toggleRecruiterVerify(userId);
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Remove this job posting?')) return;
    try {
      await adminApi.deleteJob(jobId);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      const updatedStats = await adminApi.getStats();
      setStats(updatedStats);
      setMsg({ type: 'success', text: 'Job removed by admin.' });
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredUsers = users.filter(
    (u) => !q || u.fullName?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
  );
  const filteredJobs = jobs.filter(
    (j) => !q || j.title?.toLowerCase().includes(q) || j.companyName?.toLowerCase().includes(q)
  );

  return (
    <div className="container py-4 py-md-5">
      <h2 className="fw-bold mb-1">Admin Control Center</h2>
      <p className="text-muted small mb-4">
        Monitor platform metrics, manage users &amp; recruiters, and moderate job postings.
      </p>

      {msg.text && <div className={`alert alert-${msg.type} py-2 small`}>{msg.text}</div>}

      {stats && (
        <div className="row g-3 mb-4">
          <div className="col-6 col-lg-3">
            <div className="hh-card p-3 p-md-4 d-flex align-items-center gap-3">
              <span className="hh-icon-box hh-icon-box-primary">
                <Users size={20} />
              </span>
              <div>
                <div className="text-muted small">Total Users</div>
                <div className="fs-3 fw-bold lh-1 mt-1">{stats.totalUsers}</div>
                <div className="text-muted mt-1" style={{ fontSize: '0.73rem' }}>
                  {stats.totalJobSeekers} Seekers &bull; {stats.totalRecruiters} Recruiters
                </div>
              </div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="hh-card p-3 p-md-4 d-flex align-items-center gap-3">
              <span className="hh-icon-box hh-icon-box-info">
                <Briefcase size={20} />
              </span>
              <div>
                <div className="text-muted small">Open / Total Jobs</div>
                <div className="fs-3 fw-bold lh-1 mt-1">
                  {stats.openJobs} / {stats.totalJobs}
                </div>
                <div className="text-muted mt-1" style={{ fontSize: '0.73rem' }}>
                  {stats.totalCompanies} Companies
                </div>
              </div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="hh-card p-3 p-md-4 d-flex align-items-center gap-3">
              <span className="hh-icon-box hh-icon-box-success">
                <FileCheck2 size={20} />
              </span>
              <div>
                <div className="text-muted small">Applications</div>
                <div className="fs-3 fw-bold lh-1 mt-1">{stats.totalApplications}</div>
                <div className="text-muted mt-1" style={{ fontSize: '0.73rem' }}>
                  {stats.shortlistedApplications} Shortlisted
                </div>
              </div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="hh-card p-3 p-md-4 d-flex align-items-center gap-3">
              <span className="hh-icon-box hh-icon-box-warning">
                <Calendar size={20} />
              </span>
              <div>
                <div className="text-muted small">Interviews</div>
                <div className="fs-3 fw-bold lh-1 mt-1">{stats.scheduledInterviews}</div>
                <div className="text-muted mt-1" style={{ fontSize: '0.73rem' }}>
                  Across platform
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div className="hh-tab-bar">
          <button
            className={`hh-tab-btn ${tab === 'users' ? 'active' : ''}`}
            onClick={() => setTab('users')}
          >
            Users &amp; Recruiters ({users.length})
          </button>
          <button
            className={`hh-tab-btn ${tab === 'jobs' ? 'active' : ''}`}
            onClick={() => setTab('jobs')}
          >
            Job Moderation ({jobs.length})
          </button>
        </div>

        <div className="input-group input-group-sm" style={{ maxWidth: '280px' }}>
          <span className="input-group-text">
            <Search size={14} />
          </span>
          <input
            type="text"
            className="form-control"
            placeholder="Search users, emails, jobs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {tab === 'users' && (
        <div className="hh-card p-4">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Verification</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="fw-semibold">{u.fullName}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className="hh-badge hh-badge-neutral">{u.role}</span>
                    </td>
                    <td>{u.companyName || '-'}</td>
                    <td>
                      <span className={`hh-badge ${u.active ? 'hh-badge-success' : 'hh-badge-danger'}`}>
                        {u.active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td>
                      {u.role === 'ROLE_RECRUITER' ? (
                        <span
                          className={`hh-badge ${
                            u.recruiterVerified ? 'hh-badge-primary' : 'hh-badge-warning'
                          }`}
                        >
                          {u.recruiterVerified ? 'Verified' : 'Unverified'}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        {u.role !== 'ROLE_ADMIN' && (
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => handleToggleUser(u.id)}
                          >
                            {u.active ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                        {u.role === 'ROLE_RECRUITER' && (
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleToggleVerify(u.id)}
                          >
                            {u.recruiterVerified ? 'Unverify' : 'Verify'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'jobs' && (
        <div className="hh-card p-4">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Company</th>
                  <th>Recruiter</th>
                  <th>Status</th>
                  <th>Expires</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map((job) => (
                  <tr key={job.id}>
                    <td className="fw-semibold">{job.title}</td>
                    <td>{job.companyName}</td>
                    <td>{job.recruiterName}</td>
                    <td>
                      <span className={getStatusBadgeClass(job.status)}>{job.status}</span>
                    </td>
                    <td>{formatDate(job.expirationDate)}</td>
                    <td>
                      <button
                        className="hh-icon-btn text-danger"
                        onClick={() => handleDeleteJob(job.id)}
                        title="Remove job"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
