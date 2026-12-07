import axiosClient from './axiosClient';

export const authApi = {
  register: (payload) => axiosClient.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => axiosClient.post('/auth/login', payload).then((r) => r.data),
  forgotPassword: (payload) => axiosClient.post('/auth/forgot-password', payload).then((r) => r.data),
  resetPassword: (payload) => axiosClient.post('/auth/reset-password', payload).then((r) => r.data),
  me: () => axiosClient.get('/auth/me').then((r) => r.data)
};

export const jobsApi = {
  search: (params) => axiosClient.get('/jobs', { params }).then((r) => r.data),
  getById: (id) => axiosClient.get(`/jobs/${id}`).then((r) => r.data),
  getCategories: () => axiosClient.get('/jobs/categories').then((r) => r.data)
};

export const seekerApi = {
  getProfile: () => axiosClient.get('/seeker/profile').then((r) => r.data),
  updateProfile: (payload) => axiosClient.put('/seeker/profile', payload).then((r) => r.data),
  getResumes: () => axiosClient.get('/seeker/resumes').then((r) => r.data),
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosClient
      .post('/seeker/resumes', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      .then((r) => r.data);
  },
  downloadResume: (resumeId) =>
    axiosClient.get(`/seeker/resumes/${resumeId}/download`, { responseType: 'blob' }),
  deleteResume: (resumeId) => axiosClient.delete(`/seeker/resumes/${resumeId}`).then((r) => r.data)
};

export const applicationsApi = {
  apply: (payload) => axiosClient.post('/applications', payload).then((r) => r.data),
  getMyApplications: (params) => axiosClient.get('/applications/my', { params }).then((r) => r.data),
  withdraw: (id) => axiosClient.patch(`/applications/${id}/withdraw`).then((r) => r.data)
};

export const recruiterApi = {
  getProfile: () => axiosClient.get('/recruiter/profile').then((r) => r.data),
  updateProfile: (payload) => axiosClient.put('/recruiter/profile', payload).then((r) => r.data),
  getMyJobs: (params) => axiosClient.get('/recruiter/jobs', { params }).then((r) => r.data),
  createJob: (payload) => axiosClient.post('/recruiter/jobs', payload).then((r) => r.data),
  updateJob: (id, payload) => axiosClient.put(`/recruiter/jobs/${id}`, payload).then((r) => r.data),
  deleteJob: (id) => axiosClient.delete(`/recruiter/jobs/${id}`).then((r) => r.data),
  getJobApplicants: (jobId, params) =>
    axiosClient.get(`/recruiter/jobs/${jobId}/applicants`, { params }).then((r) => r.data),
  getAllApplicants: () => axiosClient.get('/recruiter/applicants').then((r) => r.data),
  updateApplicationStatus: (appId, payload) =>
    axiosClient.patch(`/recruiter/applications/${appId}/status`, payload).then((r) => r.data),
  scheduleInterview: (payload) => axiosClient.post('/recruiter/interviews', payload).then((r) => r.data),
  getMyInterviews: () => axiosClient.get('/recruiter/interviews').then((r) => r.data),
  downloadCandidateResume: (resumeId) =>
    axiosClient.get(`/recruiter/resumes/${resumeId}/download`, { responseType: 'blob' })
};

export const notificationsApi = {
  list: () => axiosClient.get('/notifications').then((r) => r.data),
  unreadCount: () => axiosClient.get('/notifications/unread-count').then((r) => r.data),
  markRead: (id) => axiosClient.patch(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => axiosClient.patch('/notifications/read-all').then((r) => r.data)
};

export const adminApi = {
  getStats: () => axiosClient.get('/admin/stats').then((r) => r.data),
  getUsers: () => axiosClient.get('/admin/users').then((r) => r.data),
  toggleUserActive: (userId) => axiosClient.patch(`/admin/users/${userId}/toggle-active`).then((r) => r.data),
  toggleRecruiterVerify: (userId) =>
    axiosClient.patch(`/admin/recruiters/${userId}/toggle-verify`).then((r) => r.data),
  getAllJobs: () => axiosClient.get('/admin/jobs').then((r) => r.data),
  deleteJob: (jobId) => axiosClient.delete(`/admin/jobs/${jobId}`).then((r) => r.data)
};
