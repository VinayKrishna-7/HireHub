import React, { useEffect, useRef, useState } from 'react';
import { Download, FileText, Trash2, Upload } from 'lucide-react';
import { seekerApi } from '../api/services';
import { extractErrorMessage } from '../api/axiosClient';
import { formatDateTime, triggerBlobDownload } from '../utils/formatters';

export default function SeekerProfilePage() {
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({
    headline: '',
    summary: '',
    location: '',
    skills: '',
    experienceYears: 0,
    education: '',
    linkedinUrl: '',
    githubUrl: '',
    expectedSalary: '',
    phone: ''
  });
  const [resumes, setResumes] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const loadProfile = async () => {
    try {
      const data = await seekerApi.getProfile();
      setForm({
        headline: data.headline || '',
        summary: data.summary || '',
        location: data.location || '',
        skills: data.skills || '',
        experienceYears: data.experienceYears ?? 0,
        education: data.education || '',
        linkedinUrl: data.linkedinUrl || '',
        githubUrl: data.githubUrl || '',
        expectedSalary: data.expectedSalary ?? '',
        phone: data.phone || ''
      });
      setResumes(data.resumes || []);
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      await seekerApi.updateProfile({
        ...form,
        experienceYears: Number(form.experienceYears || 0),
        expectedSalary: form.expectedSalary ? Number(form.expectedSalary) : null
      });
      setMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadResume = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    if (!selectedFile.name.toLowerCase().endsWith('.pdf')) {
      setMsg({ type: 'danger', text: 'Only PDF files (.pdf) are allowed.' });
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      setMsg({ type: 'danger', text: 'Resume size must be 5 MB or less.' });
      return;
    }
    setUploading(true);
    setMsg({ type: '', text: '' });
    try {
      await seekerApi.uploadResume(selectedFile);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      await loadProfile();
      setMsg({ type: 'success', text: 'PDF resume uploaded successfully.' });
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (resume) => {
    try {
      const res = await seekerApi.downloadResume(resume.id);
      triggerBlobDownload(res.data, resume.fileName);
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleDeleteResume = async (id) => {
    try {
      await seekerApi.deleteResume(id);
      setResumes((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setMsg({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  return (
    <div className="container py-4 py-md-5">
      <h2 className="fw-bold mb-1">Candidate Profile &amp; Resume</h2>
      <p className="text-muted small mb-4">Keep your experience, skills, and PDF resume up to date</p>

      {msg.text && <div className={`alert alert-${msg.type} py-2 small`}>{msg.text}</div>}

      <div className="row g-4">
        <div className="col-lg-7">
          <form onSubmit={handleSaveProfile} className="hh-card p-4">
            <h5 className="fw-bold mb-3">Professional Details</h5>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Professional Headline</label>
              <input
                type="text"
                name="headline"
                className="form-control"
                placeholder="e.g. Java Full Stack Developer | Spring Boot & React"
                value={form.headline}
                onChange={handleChange}
              />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Location</label>
                <input
                  type="text"
                  name="location"
                  className="form-control"
                  value={form.location}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Phone</label>
                <input
                  type="text"
                  name="phone"
                  className="form-control"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Skills (comma separated)</label>
              <input
                type="text"
                name="skills"
                className="form-control"
                placeholder="Java, Spring Boot, Hibernate, React, MySQL, Docker"
                value={form.skills}
                onChange={handleChange}
              />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Experience (Yrs)</label>
                <input
                  type="number"
                  min="0"
                  name="experienceYears"
                  className="form-control"
                  value={form.experienceYears}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Expected Salary (INR)</label>
                <input
                  type="number"
                  min="0"
                  name="expectedSalary"
                  className="form-control"
                  value={form.expectedSalary}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Education</label>
                <input
                  type="text"
                  name="education"
                  className="form-control"
                  placeholder="B.Tech CSE"
                  value={form.education}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">LinkedIn URL</label>
                <input
                  type="url"
                  name="linkedinUrl"
                  className="form-control"
                  value={form.linkedinUrl}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">GitHub URL</label>
                <input
                  type="url"
                  name="githubUrl"
                  className="form-control"
                  value={form.githubUrl}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Professional Summary</label>
              <textarea
                rows="4"
                name="summary"
                className="form-control"
                value={form.summary}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="btn btn-primary px-4" disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>

        <div className="col-lg-5">
          <div className="hh-card p-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="hh-icon-box hh-icon-box-primary" style={{ width: 34, height: 34, borderRadius: 8 }}>
                <FileText size={17} />
              </span>
              <h5 className="fw-bold mb-0">PDF Resumes</h5>
            </div>

            <form onSubmit={handleUploadResume} className="mb-4">
              <label className="form-label small fw-semibold">Upload Resume (PDF, max 5 MB)</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="form-control form-control-sm mb-2"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              />
              <button
                type="submit"
                className="btn btn-outline-primary btn-sm w-100 d-inline-flex align-items-center justify-content-center gap-1"
                disabled={!selectedFile || uploading}
              >
                <Upload size={14} />
                <span>{uploading ? 'Uploading...' : 'Upload PDF Resume'}</span>
              </button>
            </form>

            {resumes.length === 0 ? (
              <p className="text-muted small mb-0">No resumes uploaded yet.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {resumes.map((r) => (
                  <div
                    key={r.id}
                    className="p-2 px-3 rounded-3 border d-flex justify-content-between align-items-center"
                    style={{ backgroundColor: 'var(--hh-surface-subtle)' }}
                  >
                    <div>
                      <div className="fw-semibold small d-flex align-items-center gap-2">
                        <span>{r.fileName}</span>
                        {r.primaryResume && <span className="hh-badge hh-badge-success">Primary</span>}
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                        {(r.fileSize / 1024).toFixed(1)} KB &bull; {formatDateTime(r.uploadedAt)}
                      </div>
                    </div>
                    <div className="d-flex gap-1">
                      <button
                        type="button"
                        className="hh-icon-btn"
                        onClick={() => handleDownload(r)}
                        title="Download"
                      >
                        <Download size={14} />
                      </button>
                      <button
                        type="button"
                        className="hh-icon-btn text-danger"
                        onClick={() => handleDeleteResume(r.id)}
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
