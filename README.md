# Placement Portal

A campus placement portal with separate student, recruiter, and administrator workflows. The React app runs in the browser and calls a Spring Boot REST API. H2 stores application data; uploaded resumes are stored in the backend's `uploads/` directory.

## Requirements

- Java 25 or newer
- Node.js 20.19 or newer (Node.js 22.12+ is also supported by Vite 8)
- npm

## Run on macOS

Open two Terminal windows.

### 1. Start the backend

```sh
export JWT_SECRET="$(openssl rand -base64 48)"
bash ./mvnw spring-boot:run
```

Run this from the project root folder. If Terminal opens somewhere else, first change directory to the folder where you saved the project.

The API starts at `http://localhost:8080`. Keep this Terminal window open while using the portal. If you restart the backend and want existing browser sessions to remain valid, reuse the same `JWT_SECRET` value.

### 2. Start the frontend

In the second Terminal window:

```sh
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. Vite forwards `/api` requests to the backend on port 8080.

## First use

Create a student or recruiter account from the registration links on the login page. Recruiter accounts need administrator verification before posting jobs. The local development profile loads sample data. The production profile does not load demo accounts; set the admin bootstrap variables below to create the first production admin.

The default H2 database is in-memory, so its records may reset when the backend stops. Resume files are written to `uploads/`.

## Project layout

- `frontend/` - React frontend (Vite)
- `src/main/java/` - Spring Boot API, business logic, persistence, and authentication
- `src/main/resources/` - backend configuration and static resources
- `uploads/` - locally stored resume files

## Security configuration

Set `JWT_SECRET` in the environment before starting the backend. The fallback value in `application.properties` is for local development only. Do not use it for a public deployment. This project is a prototype; review authentication, authorization, file access, and database configuration before deploying it with real student information.

## Live deployment preparation

The application has a production Spring profile for PostgreSQL. Configure the backend service with these environment variables before starting it:

- `SPRING_PROFILES_ACTIVE=prod`
- `DATABASE_URL` as a JDBC URL, for example `jdbc:postgresql://<host>:5432/<database>`
- `DATABASE_USERNAME` and `DATABASE_PASSWORD` from the managed database
- `JWT_SECRET` as a newly generated, private random value
- `CORS_ALLOWED_ORIGINS` as the frontend's exact HTTPS origin (no trailing slash)
- `UPLOAD_DIR` pointing to persistent storage if resumes must survive redeploys
- `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD` to securely create the first production admin account. Set both or neither; the password is BCrypt-hashed. After the account is created, remove the bootstrap password from the host settings.

The frontend build reads `VITE_API_BASE_URL`; set it to the backend API origin ending in `/api` when the frontend and backend have different hostnames. For example: `https://api.example.com/api`. If both are served from the same origin, leave it unset and the frontend uses `/api`.

When the frontend and backend use different hostnames, the production profile uses secure `SameSite=None` cookies so browser sessions can be refreshed. The browser must access both services over HTTPS. The local `uploads/` folder is ignored by Git and is not a persistent production file store; attach a persistent disk or replace it with object storage before relying on uploaded resumes in production.

This repository is prepared for environment-based deployment, but the exact build and start settings depend on the hosting provider. The app is currently a prototype; do not put real student records online until access controls and file storage have been reviewed.
