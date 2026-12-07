import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { jobsApi, recruiterApi } from '../api/services';
import { extractErrorMessage } from '../api/axiosClient';

export default function JobFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    category: 'Software Engineering',
    description: '',
    requiredSkills: '',
    location: '',
    employmentType: 'FULL_TIME',
    minSalary: '',
    maxSalary: '',
    minExperience: 0,
    maxExperience: 5,
    expirationDate: '',
    status: 'OPEN'
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit) {
      jobsApi
        .getById(id)
        .then((job) => {
          setForm({
            title: job.title || '',
            category: job.category || 'Software Engineering',
            description: job.description || '',
            requiredSkills: job.requiredSkills || '',
            location: job.location || '',
            employmentType: job.employmentType || 'FULL_TIME',
            minSalary: job.minSalary ?? '',
            maxSalary: job.maxSalary ?? '',
            minExperience: job.minExperience ?? 0,
            maxExperience: job.maxExperience ?? 5,
            expirationDate: job.expirationDate || '',
            status: job.status || 'OPEN'
          });
        })
        .catch((err) => setError(extractErrorMessage(err)));
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.minSalary && form.maxSalary && Number(form.minSalary) > Number(form.maxSalary)) {
      setError('Minimum salary cannot exceed maximum salary.');
      return;
    }
    if (Number(form.minExperience) > Number(form.maxExperience)) {
      setError('Minimum experience cannot exceed maximum experience.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        minSalary: form.minSalary ? Number(form.minSalary) : null,
        maxSalary: form.maxSalary ? Number(form.maxSalary) : null,
        minExperience: Number(form.minExperience),
        maxExperience: Number(form.maxExperience)
      };
      if (isEdit) await recruiterApi.updateJob(id, payload);
      else await recruiterApi.createJob(payload);
      navigate('/recruiter/dashboard');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container py-4 py-md-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <Link
            to="/recruiter/dashboard"
            className="btn btn-link text-decoration-none ps-0 mb-2 d-inline-flex align-items-center gap-1"
          >
            <ArrowLeft size={16} />
            <span>Back to Recruiter Hub</span>
          </Link>

          <form onSubmit={handleSubmit} className="hh-card p-4 p-md-5">
            <h3 className="fw-bold mb-1">{isEdit ? 'Edit Job Posting' : 'Post a New Job'}</h3>
            <p className="text-muted small mb-4">
              Provide clear role details, required skills, and compensation range.
            </p>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            <div className="row g-3 mb-3">
              <div className="col-md-8">
                <label className="form-label small fw-semibold">Job Title *</label>
                <input
                  type="text"
                  name="title"
                  required
                  className="form-control"
                  placeholder="e.g. Senior Java Full Stack Developer"
                  value={form.title}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Category *</label>
                <input
                  type="text"
                  name="category"
                  required
                  className="form-control"
                  value={form.category}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Location *</label>
                <input
                  type="text"
                  name="location"
                  required
                  className="form-control"
                  placeholder="e.g. Bengaluru or Remote"
                  value={form.location}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Employment Type *</label>
                <select
                  name="employmentType"
                  className="form-select"
                  value={form.employmentType}
                  onChange={handleChange}
                >
                  <option value="FULL_TIME">Full Time</option>
                  <option value="PART_TIME">Part Time</option>
                  <option value="CONTRACT">Contract</option>
                  <option value="INTERNSHIP">Internship</option>
                  <option value="REMOTE">Remote</option>
                </select>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">
                Required Skills (comma separated) *
              </label>
              <input
                type="text"
                name="requiredSkills"
                required
                className="form-control"
                placeholder="Java 17, Spring Boot, React, MySQL, Docker"
                value={form.requiredSkills}
                onChange={handleChange}
              />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Min Salary (INR)</label>
                <input
                  type="number"
                  min="0"
                  name="minSalary"
                  className="form-control"
                  value={form.minSalary}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Max Salary (INR)</label>
                <input
                  type="number"
                  min="0"
                  name="maxSalary"
                  className="form-control"
                  value={form.maxSalary}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Min Exp (Yrs)</label>
                <input
                  type="number"
                  min="0"
                  name="minExperience"
                  required
                  className="form-control"
                  value={form.minExperience}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Max Exp (Yrs)</label>
                <input
                  type="number"
                  min="0"
                  name="maxExperience"
                  required
                  className="form-control"
                  value={form.maxExperience}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Application Deadline *</label>
                <input
                  type="date"
                  name="expirationDate"
                  min={new Date().toISOString().split('T')[0]}
                  required
                  className="form-control"
                  value={form.expirationDate}
                  onChange={handleChange}
                />
              </div>
              {isEdit && (
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Status</label>
                  <select
                    name="status"
                    className="form-select"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
              )}
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold">Job Description *</label>
              <textarea
                rows="5"
                name="description"
                required
                className="form-control"
                placeholder="Describe responsibilities, tech stack, and qualifications..."
                value={form.description}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="btn btn-primary px-4 py-2" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Update Job Posting' : 'Publish Job Posting'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
