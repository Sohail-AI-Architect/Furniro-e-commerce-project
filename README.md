# Furniro - Full-Stack Furniture E-Commerce

[![CI](https://github.com/Sohail-AI-Architect/Furniro-e-commerce-project/actions/workflows/ci.yml/badge.svg)](https://github.com/Sohail-AI-Architect/Furniro-e-commerce-project/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://furniro-e-commerce-project.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](./LICENSE)

![Furniro Live Preview](docs/screenshots/furniro-live-home.png)

Furniro is a full-stack furniture e-commerce application with a polished Next.js storefront, real JWT authentication, and a FastAPI backend for products, newsletter signups, contact inquiries, and order placement.

**Live demo:** https://furniro-e-commerce-project.vercel.app

## What It Includes

- **Storefront UX:** home, shop, product detail, cart, wishlist, comparison, blog, contact, and checkout flows.
- **Real authentication:** sign up, sign in, sign out, and session restore via JWT (`/api/auth/*`).
- **Backend API:** FastAPI + SQLAlchemy + SQLite with seeded Furniro catalog and persistent records.
- **Quality gates:** repository hygiene checks, frontend lint/typecheck/build, and backend pytest suite in CI.

## Architecture

```mermaid
flowchart LR
    U["User Browser"] --> FE["Next.js 15 Frontend<br/>App Router + React + TypeScript"]
    FE -->|"NEXT_PUBLIC_API_BASE_URL"| API["FastAPI Backend<br/>Auth + Storefront API"]
    API --> DB[("SQLite / SQLAlchemy")]
    API --> AUTH["JWT Auth<br/>HS256 + Argon2 Passwords"]
    FE --> PAGES["Storefront Pages<br/>Home · /shop · Product Detail · /cart<br/>/checkout · /signin · /signup · /contact · /blog"]
    API --> ROUTES["API Routes<br/>/health · /api/auth/* · /api/products<br/>/api/newsletter · /api/contact · /api/orders"]
    GH["GitHub Actions CI"] --> HY["Repository Hygiene"]
    GH --> FECHK["Frontend Checks"]
    GH --> BECHK["Backend Tests"]
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS |
| Backend | FastAPI, SQLAlchemy, SQLite |
| Auth | JWT (PyJWT, HS256) + Argon2 password hashing (`pwdlib`) |
| Testing | pytest, FastAPI TestClient |
| CI | GitHub Actions (3 jobs) |
| Deployment | Vercel (frontend) |

## API Reference

| Method | Endpoint | Auth | Description |
|---|---|---:|---|
| `GET` | `/health` | No | Health check |
| `POST` | `/api/auth/signup` | No | Create account (`201`, `409` duplicate, validation errors) |
| `POST` | `/api/auth/signin` | No | Sign in and receive JWT (`401` on invalid credentials) |
| `GET` | `/api/auth/me` | Bearer | Restore current user session (`401` + `WWW-Authenticate: Bearer` on invalid/missing token) |
| `GET` | `/api/products` | No | List deterministic seeded Furniro catalog |
| `POST` | `/api/newsletter` | No | Subscribe email to newsletter |
| `POST` | `/api/contact` | No | Submit contact inquiry |
| `POST` | `/api/orders` | Optional | Place order (server-side totals; links to user when valid Bearer token is provided) |

## Environment Variables

### Frontend (`.env.example`)

| Name | Example / Placeholder | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:8000` | Base URL for the FastAPI backend |
| `NEXT_PUBLIC_SITE_URL` | `https://your-frontend-domain.example` | Public site URL used for metadata |

### Backend (`backend/.env.example`)

| Name | Example / Placeholder | Purpose |
|---|---|---|
| `APP_ENV` | `development` | App environment (`development`, `test`, `production`) |
| `APP_NAME` | `Furniro API` | API display name |
| `JWT_SECRET_KEY` | `change-me-for-local-dev-only` | JWT signing secret (**set a strong secret in production**) |
| `JWT_ALGORITHM` | `HS256` | JWT signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` | Access token lifetime |
| `DATABASE_URL` | `sqlite:///./furniro.db` | SQLAlchemy database URL |
| `CORS_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Allowed frontend origins (comma-separated) |
| `SEED_DEMO_DATA` | `true` | Seed deterministic catalog data on startup |

> Never commit real secrets. Use `.env.example` files as templates only.

## Quick Start

### 1) Frontend

```bash
npm install
cp .env.example .env.local   # optional (defaults work for local dev)
npm run dev
```

Frontend runs at `http://localhost:3000`.

### 2) Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Backend runs at `http://localhost:8000` (`/health` for a quick check).

## Quality Checks

```bash
# Repository hygiene
python scripts/ci_hygiene.py

# Frontend
npm run lint
npm run typecheck
npm run build

# Backend
cd backend
pytest
```

## CI

GitHub Actions workflow: `.github/workflows/ci.yml`

1. **Repository hygiene** - `python scripts/ci_hygiene.py`
2. **Frontend checks** - `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build`
3. **Backend tests** - `pytest`

## Project Structure

```text
.
├── app/                    # Next.js App Router pages
├── components/             # UI components + Auth/Cart providers
├── lib/                    # Frontend utilities (API client, product data)
├── backend/
│   ├── app/                # FastAPI app (config, models, routers, auth)
│   ├── tests/              # Pytest suite
│   ├── requirements.txt
│   └── .env.example
├── scripts/
│   └── ci_hygiene.py       # UTF-8/LF/BOM/trailing-whitespace/secret checks
├── .github/workflows/ci.yml
└── README.md
```

## Notes

- Cart and wishlist remain client-side for a fast storefront UX; checkout posts orders to the backend API.
- Auth uses a real backend-issued JWT stored in browser local storage and restored via `/api/auth/me`.
- The backend enforces server-side order totals from the seeded product catalog.

## License

MIT - see [LICENSE](./LICENSE).
