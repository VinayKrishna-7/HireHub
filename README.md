# HireHub

Full-stack job portal and recruitment management system built with Java 17, Spring Boot 3, MySQL 8, and React.

## Tech Stack

- **Backend:** Java 17, Spring Boot 3, Spring Security (JWT), Spring Data JPA, MySQL 8, Swagger
- **Frontend:** React 18, Vite, React Router, Axios, Bootstrap 5
- **Testing & Ops:** JUnit 5, Mockito, Docker, Docker Compose

## Roles

- **Job Seeker:** Profile & PDF resume management, job search/filtering, application tracking, interview schedule view
- **Recruiter:** Company profile, job CRUD, applicant screening, resume downloads, interview scheduling
- **Admin:** Platform metrics, user activation, recruiter verification, job moderation

## Getting Started

### Deploy on Render

This repository includes a `render.yaml` Blueprint for deploying PostgreSQL, the Spring Boot API, and the React frontend together on Render:

1. In Render, choose **New + → Blueprint** and connect `VinayKrishna-7/HireHub`.
2. Render provisions `hirehub-db` (PostgreSQL), `hirehub-backend` (Docker Web Service), and `hirehub-frontend` (Static Site).

### Docker

```bash
docker compose up --build
```

- App: `http://localhost:3000`
- API: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger-ui.html`

### Local Development

**Backend**
```bash
cd backend
mvn spring-boot:run
```
For an in-memory H2 database without local MySQL:
```bash
mvn spring-boot:run -Dspring-boot.run.profiles=h2
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

## Project Layout

```
├── backend/       Spring Boot API & tests
├── frontend/      React SPA
├── database/      MySQL schema
├── postman/       API collection
└── docker-compose.yml
```
