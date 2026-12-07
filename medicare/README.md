# MediCare — Hospital Appointment & Patient Management System

Full-stack Hospital Appointment, Prescription, and Billing Management System built with **Java 17, Spring Boot 3, Spring Security (JWT), Spring Data JPA, MySQL 8, React 18, Bootstrap 5, JUnit 5, Mockito, Swagger, and Docker**.

---

## Key Features

- **4 User Roles:** `ADMIN`, `DOCTOR`, `PATIENT`, `RECEPTIONIST` with stateless JWT authentication & role-based access control (`@PreAuthorize`).
- **Double-Booking Prevention:** Uses `@Transactional` + JPA `PESSIMISTIC_WRITE` lock on the doctor record plus slot-window validation so concurrent patients cannot book the same time slot.
- **Patient & Doctor Profiles:** Medical history, allergies, emergency contacts, specializations, consultation fees, and weekly doctor availability schedules.
- **Digital Prescriptions:** Doctors issue multi-medicine prescriptions (dosage, frequency, duration, clinical notes) linked to appointments.
- **Billing & Partial/Full Payments:** Automatic consultation fee + medicine + lab + discount + tax calculation, with payment tracking (`CASH`, `CARD`, `UPI`, `INSURANCE`).
- **Notifications:** Automatic alerts on booking confirmation, rescheduling, cancellation, reminders, prescriptions, and payments.
- **Admin & Receptionist Dashboards:** Real-time hospital KPIs, doctor/staff onboarding, patient directory, and user status control.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Backend | Java 17, Spring Boot 3.3.5, Spring MVC, Spring Data JPA, Hibernate, Spring Security, JJWT 0.12.6 |
| Database | MySQL 8 (production/Docker), H2 (quick dev & unit tests) |
| Frontend | React 18, Vite, React Router 6, Axios, Bootstrap 5, Bootstrap Icons |
| Testing & Docs | JUnit 5, Mockito, Springdoc OpenAPI / Swagger UI, Postman Collection |
| DevOps | Docker, Multi-stage Dockerfiles, Nginx reverse proxy, Docker Compose |

---

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
cd medicare
docker compose up --build
```

- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:8080`
- **Swagger UI:** `http://localhost:8080/swagger-ui.html`

### Option 2: Local Development (Zero-Config H2 Database)

**Backend**
```bash
cd medicare/backend
mvn spring-boot:run -Dspring-boot.run.profiles=h2
```

**Frontend**
```bash
cd medicare/frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

---

## Demo Accounts (Seeded Automatically)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@medicare.com` | `Admin@123` |
| Doctor | `doctor@medicare.com` | `Doctor@123` |
| Patient | `patient@medicare.com` | `Patient@123` |
| Receptionist | `receptionist@medicare.com` | `Recep@123` |

---

## Project Structure

```text
medicare/
├── backend/
│   ├── src/main/java/com/medicare/
│   │   ├── config/        # OpenAPI & DataSeeder
│   │   ├── controller/    # REST Controllers
│   │   ├── dto/           # Request & Response DTOs + PagedResponse
│   │   ├── entity/        # 12 JPA Entities + Enums
│   │   ├── exception/     # GlobalExceptionHandler & custom exceptions
│   │   ├── mapper/        # MediCareMapper
│   │   ├── repository/    # Spring Data JPA Repositories
│   │   ├── security/      # JWT Provider, Filter, SecurityConfig
│   │   └── service/       # Business Logic & @Transactional workflows
│   ├── src/test/java/     # JUnit 5 & Mockito Unit Tests
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── api/           # Axios client with JWT interceptor
│   │   ├── components/    # DashboardLayout, ProtectedRoute, Badges, Pagination
│   │   ├── context/       # AuthContext
│   │   └── pages/         # 14 responsive pages
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── database/
│   └── schema.sql         # MySQL 8 DDL for all 12 tables
├── docs/
│   └── MEDICARE_GUIDE.md  # Full module-by-module teaching & interview guide
├── postman/
│   └── MediCare_API.postman_collection.json
└── docker-compose.yml
```

---

## Running Backend Unit Tests

```bash
cd medicare/backend
mvn test
```

## Resume Bullet Points (Sample)

- Engineered **MediCare**, a full-stack Hospital Appointment & Patient Management System using **Java 17, Spring Boot 3, Spring Security (JWT), MySQL 8, and React.js**, supporting 4 role-based portals (`Admin`, `Doctor`, `Patient`, `Receptionist`).
- Implemented concurrency-safe appointment booking using `@Transactional` and JPA `PESSIMISTIC_WRITE` locking to prevent double-booking across live doctor schedules.
- Designed a normalized 12-table relational schema for patients, doctors, availability, appointments, multi-medicine prescriptions, itemized billing, payments, and notifications, backed by JUnit 5 / Mockito tests and Docker Compose deployment.
