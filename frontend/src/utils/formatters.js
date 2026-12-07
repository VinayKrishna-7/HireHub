export function formatCurrencyRange(min, max) {
  if (!min && !max) return 'Competitive';
  const fmt = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  if (min && max) return `${fmt(min)} - ${fmt(max)}`;
  return min ? `From ${fmt(min)}` : `Up to ${fmt(max)}`;
}

export function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function formatDateTime(value) {
  if (!value) return '-';
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function getStatusBadgeClass(status) {
  const map = {
    APPLIED: 'hh-badge hh-badge-primary',
    UNDER_REVIEW: 'hh-badge hh-badge-info',
    SHORTLISTED: 'hh-badge hh-badge-success',
    INTERVIEW_SCHEDULED: 'hh-badge hh-badge-warning',
    OFFERED: 'hh-badge hh-badge-success',
    REJECTED: 'hh-badge hh-badge-danger',
    WITHDRAWN: 'hh-badge hh-badge-neutral',
    OPEN: 'hh-badge hh-badge-success',
    CLOSED: 'hh-badge hh-badge-neutral',
    EXPIRED: 'hh-badge hh-badge-danger'
  };
  return map[status] || 'hh-badge hh-badge-neutral';
}

export function getInitials(name) {
  if (!name) return 'HH';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function formatEmploymentType(type) {
  if (!type) return '';
  return type.replace('_', ' ');
}

export function triggerBlobDownload(blobData, filename) {
  const url = window.URL.createObjectURL(new Blob([blobData], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename || 'resume.pdf');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
