import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, Briefcase, LogOut, Menu, Moon, PlusCircle, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { notificationsApi } from '../api/services';
import { getInitials } from '../utils/formatters';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    const fetchUnread = () => {
      if (isAuthenticated) {
        notificationsApi
          .unreadCount()
          .then((res) => {
            if (active) setUnreadCount(res.unreadCount || 0);
          })
          .catch(() => {});
      } else {
        setUnreadCount(0);
      }
    };
    fetchUnread();
    window.addEventListener('hirehub:notifications-updated', fetchUnread);
    return () => {
      active = false;
      window.removeEventListener('hirehub:notifications-updated', fetchUnread);
    };
  }, [isAuthenticated, user]);

  const roleLabel =
    user?.role === 'ROLE_ADMIN'
      ? 'Admin'
      : user?.role === 'ROLE_RECRUITER'
        ? 'Recruiter'
        : 'Candidate';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const dashboardPath =
    user?.role === 'ROLE_ADMIN'
      ? '/admin/dashboard'
      : user?.role === 'ROLE_RECRUITER'
        ? '/recruiter/dashboard'
        : '/seeker/dashboard';

  return (
    <nav className="navbar navbar-expand-lg hh-navbar sticky-top">
      <div className="container">
        <Link className="navbar-brand hh-brand d-flex align-items-center gap-2" to="/">
          <span className="hh-brand-icon">
            <Briefcase size={18} strokeWidth={2.3} />
          </span>
          <span>HireHub</span>
        </Link>

        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#hirehubNav"
          aria-label="Toggle navigation"
        >
          <Menu size={22} />
        </button>

        <div className="collapse navbar-collapse" id="hirehubNav">
          <ul className="navbar-nav me-auto ms-lg-3 mb-2 mb-lg-0 gap-1">
            <li className="nav-item">
              <NavLink className="nav-link hh-nav-link" to="/jobs">
                Find Jobs
              </NavLink>
            </li>
            {user?.role === 'ROLE_JOB_SEEKER' && (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link hh-nav-link" to="/seeker/dashboard">
                    Dashboard
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link hh-nav-link" to="/seeker/applications">
                    Applications
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link hh-nav-link" to="/seeker/profile">
                    Profile &amp; Resume
                  </NavLink>
                </li>
              </>
            )}
            {user?.role === 'ROLE_RECRUITER' && (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link hh-nav-link" to="/recruiter/dashboard">
                    Recruiter Hub
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    className="nav-link hh-nav-link d-inline-flex align-items-center gap-1"
                    to="/recruiter/jobs/new"
                  >
                    <PlusCircle size={15} />
                    <span>Post Job</span>
                  </NavLink>
                </li>
              </>
            )}
            {user?.role === 'ROLE_ADMIN' && (
              <li className="nav-item">
                <NavLink className="nav-link hh-nav-link" to="/admin/dashboard">
                  Admin Console
                </NavLink>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2 mt-2 mt-lg-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="hh-icon-btn"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun size={17} className="text-warning" /> : <Moon size={17} />}
            </button>

            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  className="hh-icon-btn position-relative text-decoration-none"
                  title="Notifications"
                >
                  <Bell size={17} />
                  {unreadCount > 0 && (
                    <span
                      className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                      style={{ fontSize: '0.65rem' }}
                    >
                      {unreadCount}
                    </span>
                  )}
                </Link>

                <Link
                  to={dashboardPath}
                  className="hh-avatar-chip text-decoration-none text-reset ms-1"
                >
                  <span className="hh-avatar-circle">{getInitials(user.fullName)}</span>
                  <div className="d-none d-md-flex flex-column lh-1 pe-1">
                    <span className="fw-semibold" style={{ fontSize: '0.82rem' }}>
                      {user.fullName}
                    </span>
                    <span className="text-muted" style={{ fontSize: '0.68rem' }}>
                      {roleLabel}
                    </span>
                  </div>
                </Link>

                <button
                  className="hh-icon-btn text-danger"
                  onClick={handleLogout}
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn-outline-primary btn-sm px-3" to="/login">
                  Sign In
                </Link>
                <Link className="btn btn-primary btn-sm px-3" to="/register">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
