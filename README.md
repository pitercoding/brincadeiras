# Brincadeiras

[![demo live](https://img.shields.io/badge/demo-live-4c9a4c)](https://brincadeiras-one.vercel.app)
[![CI](https://img.shields.io/github/actions/workflow/status/pitercoding/brincadeiras/ci.yml?branch=main&label=CI&logo=github)](https://github.com/pitercoding/brincadeiras/actions/workflows/ci.yml)
[![license MIT](https://img.shields.io/badge/license-MIT-4c6fbf)](LICENSE)

![Java 21](https://img.shields.io/badge/Java-21-c98a2b?logo=openjdk&logoColor=white)
![Spring Boot 4.1](https://img.shields.io/badge/Spring%20Boot-4.1-6db33f?logo=springboot&logoColor=white)
![MongoDB 8](https://img.shields.io/badge/MongoDB-8-47a248?logo=mongodb&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-2a9fbf?logo=react&logoColor=white)
![Vite 7](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)
![JavaScript JSX](https://img.shields.io/badge/JavaScript-JSX-b59b00?logo=javascript&logoColor=white)
![Docker Compose](https://img.shields.io/badge/Docker-Compose-2f73b8?logo=docker&logoColor=white)
![GitHub Actions CI](https://img.shields.io/badge/GitHub%20Actions-CI-5a6bd8?logo=githubactions&logoColor=white)

![Vercel frontend](https://img.shields.io/badge/Vercel-frontend-111111?logo=vercel&logoColor=white)
![Render backend](https://img.shields.io/badge/Render-backend-2fa37a?logo=render&logoColor=white)
![MongoDB Atlas database](https://img.shields.io/badge/MongoDB%20Atlas-database-13aa52?logo=mongodb&logoColor=white)
![OpenAI gpt-4.1-mini](https://img.shields.io/badge/OpenAI-gpt--4.1--mini-412991?logo=openai&logoColor=white)

Brincadeiras ("games" or "play activities" in Portuguese) is a full-stack web app for finding and sharing creative activities for children, using simple materials such as paper, string or a blanket. Browse and filter activities by age, add your own, or let AI invent a new one.

**Live demo:** https://brincadeiras-one.vercel.app

> The backend runs on a free Render instance that sleeps when idle. The first request after a pause can take 20 to 40 seconds while it wakes up; the app shows a message while it waits.

![Home page](docs/images/home.jpg)

## Features

- Browse activities as colour-coded cards, with a "Show more" button that reveals 12 at a time.
- Search by title or material, filter by age range, or show only AI-generated activities.
- Open an activity for its full description and materials list.
- Add your own activity, or edit and delete one with the admin key.
- "Surprise me" opens a random activity.
- "Generate with AI" asks OpenAI for an activity for a chosen age range, previews it, and saves it if you like it.
- Responsive layout, keyboard-accessible dialogs, basic SEO and social preview tags.

![Activity cards](docs/images/activity-cards.jpg)

## Screenshots

| AI-generated filter | Activity detail |
| --- | --- |
| ![AI filter](docs/images/ai-filter.jpg) | ![Activity detail](docs/images/activity-detail.jpg) |

| New activity | Generate with AI |
| --- | --- |
| ![New activity](docs/images/new-activity.jpg) | ![Generate with AI](docs/images/generate-with-ai.jpg) |

![Mobile layout](docs/images/mobile.jpg)

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 7, React Router 7, Axios, React Toastify, plain CSS |
| Backend | Java 21, Spring Boot 4, Spring Security, Spring Data MongoDB, springdoc-openapi |
| Database | MongoDB |
| AI | OpenAI Chat Completions API (`gpt-4.1-mini`) |
| Tests | JUnit and Mockito (backend), Vitest and Testing Library (frontend) |
| CI/CD | GitHub Actions, Dependabot, Docker |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

## Architecture

```mermaid
flowchart LR
  Browser --> Frontend["Frontend (React, Vite)"]
  Frontend -- "REST (axios)" --> Backend["Backend (Spring Boot)"]
  Backend --> Mongo[("MongoDB")]
  Backend -- "chat completions" --> OpenAI
```

- The backend follows a simple `controller -> service -> repository` layering, with DTOs and bean validation on input and a global exception handler that returns a consistent error body.
- Reading and creating activities is public. Updating and deleting requires the `X-Admin-Key` header, checked by a security filter. There is no user login.
- `POST /activities/generate` calls OpenAI and is rate limited per client IP, because every call costs money.

### API

Interactive documentation (Swagger UI) is served by the backend at `/swagger-ui.html`, and the raw OpenAPI 3 document at `/v3/api-docs`. Locally that is http://localhost:8080/swagger-ui.html. Use the **Authorize** button to enter the admin key and try the edit and delete endpoints.

| Method and path | Description | Access |
| --- | --- | --- |
| `GET /activities` | List all activities | Public |
| `GET /activities/{id}` | Get one activity | Public |
| `POST /activities` | Create a manual activity | Public |
| `POST /activities/ai` | Save an AI-generated activity | Public |
| `POST /activities/generate` | Generate an activity with AI (rate limited) | Public |
| `PUT /activities/{id}` | Update an activity | Admin key |
| `DELETE /activities/{id}` | Delete an activity | Admin key |
| `GET /actuator/health` | Health check | Public |
| `GET /v3/api-docs` | OpenAPI 3 document | Public |
| `GET /swagger-ui.html` | Swagger UI | Public |

## Configuration

| Variable | Used by | Purpose |
| --- | --- | --- |
| `SPRING_MONGO_URI` | Backend | MongoDB connection string. The database name is fixed to `brincadeiras`. |
| `OPENAI_API_KEY` | Backend | Enables AI generation. Without it the generate endpoint returns an error; everything else works. |
| `ADMIN_API_KEY` | Backend | Value expected in the `X-Admin-Key` header for edit and delete. If empty, those operations are disabled. |
| `VITE_BACKEND_URL` | Frontend (build time) | Base URL of the backend, for example `http://localhost:8080`. |

The backend only accepts browser requests from `http://localhost:5173` and the production frontend, so run the frontend on port 5173 locally.

## Run with Docker

The quickest way to run everything: MongoDB, the backend and the frontend in containers.

### Prerequisites

- Docker Desktop (or Docker Engine) with Docker Compose v2.
- Nothing else: Java, Maven and Node.js are not needed on your machine.

### Steps

```bash
cp .env.example .env          # then edit .env (see below)
docker compose up -d --build
```

Edit `.env` before starting:

- `OPENAI_API_KEY`: optional, only needed for AI generation.
- `ADMIN_API_KEY`: the key you will type in the app to edit or delete activities.

Then open:

| What | Where |
| --- | --- |
| App | http://localhost:5173 |
| API | http://localhost:8080/activities |
| API docs (Swagger UI) | http://localhost:8080/swagger-ui.html |
| Health check | http://localhost:8080/actuator/health |

MongoDB is not published to the host; it is only reachable by the other containers.

### Sample data

The database starts empty. To load 19 sample activities (idempotent, safe to repeat):

```bash
docker compose run --rm seed
```

The seed inserts only titles that do not exist yet and never overwrites your edits. It is a separate step on purpose, so a plain `docker compose up` does not add data.

### Images, containers and data

Images follow the `<project>-<service>` naming: `brincadeiras-mongo`, `brincadeiras-backend` and `brincadeiras-frontend`. Data lives in the named volume `brincadeiras-mongo-data` (Compose prefixes it with the project name).

```bash
docker compose logs -f backend   # follow the logs of one service
docker compose stop              # stop, keeping containers and data
docker compose down              # remove containers, keep data
docker compose down -v           # remove containers AND delete the database volume
```

## Run without Docker

Run MongoDB yourself, then start the backend and the frontend separately.

### Prerequisites

- JDK 21 and Maven 3.9 or newer.
- Node.js 22 and npm.
- A MongoDB instance: a local install (`mongodb://localhost:27017`) or a free MongoDB Atlas cluster.
- Optional: an OpenAI API key for AI generation.

### 1. Backend

```bash
cd backend
export SPRING_MONGO_URI="mongodb://localhost:27017"
export OPENAI_API_KEY="sk-..."        # optional
export ADMIN_API_KEY="change-me"      # needed to edit or delete
mvn spring-boot:run
```

On Windows PowerShell use `$env:SPRING_MONGO_URI = "mongodb://localhost:27017"` and so on instead of `export`.

Instead of environment variables you can create `backend/src/main/resources/application-secret.properties` (git-ignored, loaded by the `secret` profile) with the same values:

```properties
spring.mongodb.uri=mongodb://localhost:27017
openai.api.key=sk-...
app.admin-key=change-me
```

The API is now on http://localhost:8080.

### 2. Frontend

In another terminal:

```bash
cd frontend
echo "VITE_BACKEND_URL=http://localhost:8080" > .env.local
npm ci
npm run dev
```

Open http://localhost:5173.

### 3. Sample data (optional)

With `mongosh` installed:

```bash
mongosh "mongodb://localhost:27017/brincadeiras" --file mongo/seed.js
```

## Tests and quality checks

```bash
# Backend (no MongoDB or OpenAI needed: tests use their own configuration)
cd backend && mvn verify

# Frontend
cd frontend
npm run lint
npm test
npm run build
```

GitHub Actions runs both suites on every pull request. The `main` branch is protected: changes go through pull requests, both checks must pass, and merges are squashed.

## Deployment

- **Frontend (Vercel):** project root `frontend`, environment variable `VITE_BACKEND_URL` pointing to the backend. `frontend/vercel.json` rewrites all routes to the SPA so direct links work.
- **Backend (Render):** deployed from `backend/Dockerfile`. Set `SPRING_MONGO_URI`, `OPENAI_API_KEY` and `ADMIN_API_KEY` as environment variables, using exactly those upper-case names.
- **Database (MongoDB Atlas):** allow the backend's network access and use the connection string as `SPRING_MONGO_URI`.

## Project structure

```text
backend/    Spring Boot API (Dockerfile, Maven project)
frontend/   React app (Dockerfile, nginx.conf, Vite project)
mongo/      MongoDB Dockerfile and the sample-data seed script
docs/       README screenshots
docker-compose.yml   Local stack: mongo, backend, frontend and the on-demand seed
```

## License

Released under the [MIT License](LICENSE).

## Author

**Piter Gomes** — Computer Science Student & Full-Stack Developer

[Email](mailto:piterg.bio@gmail.com) | [LinkedIn](https://www.linkedin.com/in/piter-gomes-4a39281a1/) | [GitHub](https://github.com/pitercoding) | [Portfolio](https://portfolio-pitergomes.vercel.app/)
