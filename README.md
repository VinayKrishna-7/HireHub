# HireHub

HireHub is a full-stack job portal and recruitment management system built with Java 17, Spring Boot 3, PostgreSQL/MySQL, and React. Search and filter open roles, manage PDF resumes, track applications, and schedule interviews from one clean workspace.

[Live Demo](https://hirehub-frontend-3bmt.onrender.com)

> Note: The demo is hosted on Render's free tier. If the service has been idle, the server automatically sleeps to conserve resources—please allow 30–50 seconds for the initial wake-up on your first visit. Once loaded, all features run normally.

## Tech Stack

- **Backend:** Java 17, Spring Boot 3, Spring Security (JWT), Spring Data JPA, PostgreSQL / MySQL 8, Swagger
- **Frontend:** React 18, Vite, React Router, Axios, Bootstrap 5, Lucide Icons
- **Testing & Ops:** JUnit 5, Mockito, Docker, Render Blueprint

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
├── render.yaml    Render Blueprint
└── docker-compose.yml
```
