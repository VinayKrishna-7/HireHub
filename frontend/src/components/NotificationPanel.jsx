import React, { useEffect, useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { notificationsApi } from '../api/services';
import { formatDateTime } from '../utils/formatters';

export default function NotificationPanel() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationsApi
      .list()
      .then(setNotifications)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleMarkRead = async (id) => {
    await notificationsApi.markRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    window.dispatchEvent(new Event('hirehub:notifications-updated'));
  };

  const handleMarkAll = async () => {
    await notificationsApi.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    window.dispatchEvent(new Event('hirehub:notifications-updated'));
  };

  return (
    <div className="hh-card p-3 p-md-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="d-flex align-items-center gap-2">
          <span className="hh-icon-box hh-icon-box-primary" style={{ width: 32, height: 32, borderRadius: 8 }}>
            <Bell size={16} />
          </span>
          <h6 className="mb-0 fw-bold">Notifications</h6>
        </div>
        {notifications.some((n) => !n.read) && (
          <button
            className="btn btn-link btn-sm p-0 text-decoration-none d-inline-flex align-items-center gap-1"
            onClick={handleMarkAll}
          >
            <CheckCheck size={14} />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-muted small mb-0">Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <p className="text-muted small mb-0">You&apos;re all caught up.</p>
      ) : (
        <div className="d-flex flex-column gap-2">
          {notifications.slice(0, 6).map((n) => (
            <div
              key={n.id}
              className={`p-2 px-3 rounded-3 border d-flex justify-content-between align-items-start gap-2 ${
                n.read ? 'opacity-75' : 'border-primary border-opacity-25'
              }`}
              style={{ backgroundColor: 'var(--hh-surface-subtle)' }}
            >
              <div>
                <div className="fw-semibold small d-flex align-items-center gap-2">
                  {!n.read && <span className="hh-badge hh-badge-primary py-0 px-2">New</span>}
                  <span>{n.title}</span>
                </div>
                <div className="small text-muted mt-1">{n.message}</div>
                <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                  {formatDateTime(n.createdAt)}
                </div>
              </div>
              {!n.read && (
                <button
                  className="hh-icon-btn flex-shrink-0"
                  style={{ width: 28, height: 28 }}
                  onClick={() => handleMarkRead(n.id)}
                  title="Mark as read"
                >
                  <Check size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
