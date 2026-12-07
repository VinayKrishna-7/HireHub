import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user, getDashboardPath } = useAuth();
  const [specializations, setSpecializations] = useState([]);
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    api.get('/specializations').then((res) => setSpecializations(res.data)).catch(() => {});
    api.get('/doctors?size=4').then((res) => setDoctors(res.data.content || [])).catch(() => {});
  }, []);

  return (
    <div className="min-vh-100 d-flex flex-column bg-white">
      <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top py-3">
        <div className="container">
          <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/">
            <span className="rounded-3 p-2 text-white d-inline-flex" style={{ backgroundColor: '#0d9488' }}>
              <i className="bi bi-heart-pulse-fill" />
            </span>
            <span className="fs-4">MediCare</span>
          </Link>
          <div className="d-flex align-items-center gap-2">
            <Link to="/doctors" className="btn btn-link text-decoration-none text-dark fw-medium">
              Find Doctors
            </Link>
            {user ? (
              <Link to={getDashboardPath()} className="btn mc-btn-primary px-3">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline-secondary px-3">
                  Sign In
                </Link>
                <Link to="/register" className="btn mc-btn-primary px-3">
                  Patient Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <header className="mc-brand-gradient text-white py-5">
        <div className="container py-4">
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <span className="badge bg-white text-dark mb-3 px-3 py-2 rounded-pill">
                <i className="bi bi-shield-check text-success me-2" />
                Trusted Digital Healthcare Platform
              </span>
              <h1 className="display-5 fw-bold mb-3">
                Seamless Hospital Appointments, Prescriptions & Billing
              </h1>
              <p className="lead opacity-90 mb-4">
                Book verified specialists with zero double-booking, access digital prescriptions anytime, and track transparent hospital billing across one unified clinical portal.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/appointments/book" className="btn btn-light btn-lg fw-semibold px-4 text-dark">
                  <i className="bi bi-calendar2-check me-2 text-success" />
                  Book Appointment
                </Link>
                <Link to="/doctors" className="btn btn-outline-light btn-lg px-4">
                  Explore Specialists
                </Link>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="bg-white text-dark rounded-4 p-4 shadow-lg">
                <h5 className="fw-bold mb-3">
                  <i className="bi bi-hospital me-2 text-success" />
                  Role-Based Clinical Portals
                </h5>
                <div className="row g-3">
                  {[
                    { role: 'Patient', desc: 'Book slots, view Rx & pay bills', icon: 'bi-person-heart' },
                    { role: 'Doctor', desc: 'Manage schedule & issue Rx', icon: 'bi-clipboard2-pulse' },
                    { role: 'Receptionist', desc: 'Front-desk check-in & billing', icon: 'bi-headset' },
                    { role: 'Admin', desc: 'Hospital KPIs & staff control', icon: 'bi-graph-up-arrow' }
                  ].map((item) => (
                    <div className="col-6" key={item.role}>
                      <div className="p-3 rounded-3 border bg-light h-100">
                        <i className={`bi ${item.icon} fs-4 text-success d-block mb-2`} />
                        <div className="fw-bold small">{item.role}</div>
                        <div className="text-muted" style={{ fontSize: '0.78rem' }}>{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="py-5 bg-light">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <h3 className="fw-bold mb-1">Medical Departments</h3>
              <p className="text-muted mb-0">Consult experienced specialists across core hospital departments.</p>
            </div>
            <Link to="/doctors" className="btn btn-outline-dark btn-sm">View All Doctors</Link>
          </div>
          <div className="row g-3">
            {specializations.map((spec) => (
              <div className="col-md-4 col-lg-2" key={spec.id}>
                <Link to={`/doctors?specializationId=${spec.id}`} className="text-decoration-none">
                  <div className="mc-card p-3 h-100 text-center">
                    <i className="bi bi-bandaid fs-3 text-success mb-2 d-block" />
                    <div className="fw-semibold text-dark small">{spec.name}</div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <h3 className="fw-bold mb-4">Featured Specialists</h3>
          <div className="row g-4">
            {doctors.map((doc) => (
              <div className="col-md-6 col-lg-3" key={doc.id}>
                <div className="mc-card p-3 h-100 d-flex flex-column">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div className="rounded-circle bg-success-subtle text-success d-flex align-items-center justify-content-center fw-bold" style={{ width: 48, height: 48 }}>
                      {doc.fullName?.split(' ').slice(0, 2).map((p) => p[0]).join('')}
                    </div>
                    <div>
                      <div className="fw-bold">{doc.fullName}</div>
                      <small className="text-success fw-medium">{doc.specializationName}</small>
                    </div>
                  </div>
                  <div className="small text-muted mb-2">{doc.qualification} • {doc.experienceYears} yrs exp</div>
                  <div className="fw-bold mb-3">₹{doc.consultationFee} consultation</div>
                  <div className="mt-auto d-flex gap-2">
                    <Link to={`/doctors/${doc.id}`} className="btn btn-outline-secondary btn-sm flex-grow-1">Profile</Link>
                    <Link to={`/appointments/book?doctorId=${doc.id}`} className="btn mc-btn-primary btn-sm flex-grow-1">Book</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mt-auto py-4 border-top bg-light text-center text-muted small">
        <div className="container">
          MediCare Hospital Appointment & Patient Management System • Built with Spring Boot 3, MySQL 8 & React
        </div>
      </footer>
    </div>
  );
}
