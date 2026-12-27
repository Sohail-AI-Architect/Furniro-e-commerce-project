# Furniro — Full-Stack Furniture E-Commerce Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-furniro--e--commerce--project.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://furniro-e-commerce-project.vercel.app)
[![CI Status](https://github.com/Sohail-AI-Architect/Furniro-e-commerce-project/actions/workflows/ci.yml/badge.svg)](https://github.com/Sohail-AI-Architect/Furniro-e-commerce-project/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](./LICENSE)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

![Furniro live homepage hero](docs/screenshots/furniro-live-home.png)

**Live Demo:** https://furniro-e-commerce-project.vercel.app

Furniro is a production-minded furniture e-commerce platform that combines a polished Next.js 15 storefront with a real FastAPI backend, JWT authentication, persistent SQLite records, and automated 3-job CI verification. It is designed to showcase a complete shopping experience — from discovering products and managing a cart to creating an account, signing in, and placing orders — with clean architecture and zero committed secrets.

## Try the demo

Browse the catalog and compare product details with the cart. The API reference explains how the interface connects to the backend. Use sample information only.

[Open the demo](https://furniro-e-commerce-project.vercel.app) · [Inspect CI runs](https://github.com/Sohail-AI-Architect/Furniro-e-commerce-project/actions)

## Live Screenshots Gallery

| Storefront | Account |
|---|---|
| ![Furniro homepage hero](docs/screenshots/furniro-live-home.png) **Homepage (`/`)** — Editorial hero, featured collection, categories, and storefront navigation. | ![Furniro sign in page](docs/screenshots/furniro-live-signin.png) **Sign In (`/signin`)** — Clean JWT sign-in form with inline validation and loading states. |
| ![Furniro shop catalog](docs/screenshots/furniro-live-shop.png) **Shop (`/shop`)** — Filterable catalog grid with pricing, badges, and responsive product cards. | ![Furniro sign up page](docs/screenshots/furniro-live-signup.png) **Sign Up (`/signup`)** — Account creation with password confirmation and inline error handling. |

> All screenshots are live desktop captures (1440×900) from the deployed Vercel application.

## Project Overview & Value Proposition

**The problem:** Many e-commerce portfolio projects stop at static UI mockups — demo-only auth, fake checkout buttons, and no backend contract.

**The Furniro solution:** A complete, verifiable full-stack reference that pairs an international-grade storefront experience with a real API. Authentication is backed by Argon2 password hashing and HS256 JWTs; orders are recalculated server-side from the seeded catalog; newsletter and contact submissions persist to SQLite; and every change is guarded by repository hygiene, frontend build checks, and backend tests in GitHub Actions.

**Who it is for:** Recruiters, clients, and engineering teams evaluating a modern e-commerce architecture built with Next.js 15, TypeScript, Tailwind CSS, FastAPI, SQLAlchemy, and SQLite.

## Key Features

- **Storefront UX** — Homepage, `/shop`, product detail pages, search, blog, contact, wishlist, comparison, and responsive navigation.
- **Real JWT Authentication** — `/signin`, `/signup`, session restore via `GET /api/auth/me`, and Sign Out from the account menu (client clears token); no demo passwords or credentials stored in `localStorage`.
- **Cart, Wishlist & Comparison** — Persistent client-side shopping state with cart drawer, quantity controls, and product comparison.
- **Checkout & Orders** — Checkout posts to `POST /api/orders`; totals are validated and recalculated server-side from the backend catalog, optionally linked to the signed-in user.
- **Contact & Newsletter** — Persisted submissions backed by `/api/contact` and `/api/newsletter` with inline success/error feedback.
- **Graceful Offline Fallback** — If the backend is unreachable, forms surface clear inline messages instead of breaking the UI or using browser alerts.
- **Responsive & Accessible UI** — Mobile-first layouts, semantic landmarks, keyboard-friendly controls, visible focus states, and reduced-overflow design.
- **Automated Quality Gates** — Repository hygiene checks, lint, typecheck, production build, and pytest all enforced in CI.

## Architecture

```mermaid
flowchart LR
    U["User Browser"] --> FE["Next.js 15 Frontend<br/>App Router · React · TypeScript · Tailwind CSS"]
    FE -->|"REST / JSON<br/>NEXT_PUBLIC_API_BASE_URL"| API["FastAPI Backend<br/>Auth + Storefront API"]
    API --> DB[("SQLite / SQLAlchemy")]
    API --> AUTH["JWT Auth<br/>HS256 · Argon2 Password Hashing"]
    API --> STORE["Storefront Services<br/>Products · Newsletter · Contact · Orders"]
    FE --> PAGES["Storefront Routes<br/>Home · /shop · Product Detail · /cart<br/>/checkout · /signin · /signup · /wishlist"]
    API --> ROUTES["API Routes<br/>/health · /api/auth/* · /api/products<br/>/api/newsletter · /api/contact · /api/orders"]
    GH["GitHub Actions CI"] --> J1["Repository Hygiene"]
    GH --> J2["Frontend Checks"]
    GH --> J3["Backend Tests"]
```

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | Next.js 15 (App Router), React 19, TypeScript 5 | Server-rendered/static storefront routes, metadata, and typed UI |
| Styling | Tailwind CSS 3, PostCSS, Autoprefixer | Responsive utility-first design system and theme support |
| State & Auth | React Context (`AuthProvider`, `CartProvider`, `WishlistProvider`, `ComparisonProvider`) | Session restore, cart/wishlist persistence, and auth UI state |
| Backend | FastAPI, Pydantic v2, Uvicorn | Typed REST API, validation, OpenAPI docs, and CORS middleware |
| Database | SQLAlchemy 2, SQLite | Persistent users, products, orders, newsletter, and contact records |
| Auth & Security | PyJWT (HS256), `pwdlib` (Argon2) | Stateless JWT access tokens and secure password hashing |
| Testing | pytest, FastAPI TestClient, httpx | Backend integration tests against an isolated in-memory SQLite database |
| CI/CD | GitHub Actions (3 jobs) | Repository hygiene, frontend lint/typecheck/build, and backend tests |
| Deployment | Vercel | Live frontend hosting for the Next.js storefront |

## API Reference

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/health` | Public | API health check (`{"status":"ok"}`) |
| `POST` | `/api/auth/signup` | Public | Create an account; returns `201` with JWT + user, `400` invalid/weak input, `409` duplicate email |
| `POST` | `/api/auth/signin` | Public | Exchange email/password for a JWT; generic `401` on invalid credentials |
| `GET` | `/api/auth/me` | Bearer | Return the current user profile; missing/invalid/expired tokens return `401` with `WWW-Authenticate: Bearer` |
| `GET` | `/api/products` | Public | List the deterministic seeded Furniro catalog |
| `POST` | `/api/newsletter` | Public | Subscribe an email address (idempotent) |
| `POST` | `/api/contact` | Public | Persist a contact inquiry and return its reference id |
| `POST` | `/api/orders` | Optional Bearer | Place an order with server-side totals; links to the user when a valid token is present |

<details>
<summary>Blank configuration checklist</summary>

Copy only the settings you need into local environment files. Keep credentials outside Git.

| Template | Variable | Local value |
| --- | --- | --- |
| [.env.example](.env.example) | `NEXT_PUBLIC_API_BASE_URL` | |
| [.env.example](.env.example) | `NEXT_PUBLIC_SITE_URL` | |
| [backend/.env.example](backend/.env.example) | `APP_ENV` | |
| [backend/.env.example](backend/.env.example) | `APP_NAME` | |
| [backend/.env.example](backend/.env.example) | `JWT_SECRET_KEY` | |
| [backend/.env.example](backend/.env.example) | `JWT_ALGORITHM` | |
| [backend/.env.example](backend/.env.example) | `ACCESS_TOKEN_EXPIRE_MINUTES` | |
| [backend/.env.example](backend/.env.example) | `DATABASE_URL` | |
| [backend/.env.example](backend/.env.example) | `CORS_ORIGINS` | |
| [backend/.env.example](backend/.env.example) | `SEED_DEMO_DATA` | |

</details>

## Environment Variables

> Use the `.env.example` files as templates. Never commit real values. Replace every placeholder with your own environment-specific values.

| Variable | Scope | Example / Placeholder | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Frontend | `http://localhost:8000` | Base URL for backend API requests (set to your deployed backend URL in production) |
| `JWT_SECRET_KEY` | Backend | `change-me-for-local-dev-only` | JWT signing secret; must be a strong 32+ character value in production |
| `DATABASE_URL` | Backend | `sqlite:///./furniro.db` | SQLAlchemy database connection string |
| `CORS_ORIGINS` | Backend | `http://localhost:3000,http://127.0.0.1:3000` | Comma-separated list of allowed frontend origins |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Backend | `60` | JWT access token lifetime in minutes |

Additional backend settings (`APP_ENV`, `APP_NAME`, `JWT_ALGORITHM`, `SEED_DEMO_DATA`) are documented in `backend/.env.example`.

## Project Structure

```text
Furniro-e-commerce-project/
├── app/                          # Next.js App Router pages
│   ├── page.tsx                  # Homepage
│   ├── shop/                     # Shop catalog
│   ├── product/[slug]/           # Product detail (SSG)
│   ├── cart/                     # Cart page
│   ├── checkout/                 # Checkout → POST /api/orders
│   ├── signin/                   # JWT sign in
│   ├── signup/                   # Account sign up
│   ├── wishlist/                 # Saved products
│   ├── comparison/               # Product comparison
│   ├── blog/                     # Blog + blog detail
│   ├── contact/                  # Contact page
│   ├── about/                    # About page
│   └── layout.tsx                # Providers + site shell
├── components/                   # Storefront UI + Auth/Cart/Wishlist/Comparison providers
├── lib/
│   ├── api.ts                    # Typed fetch client + ApiError handling
│   ├── products.ts               # Catalog types/helpers
│   └── blog-posts.ts             # Blog content
├── backend/
│   ├── app/
│   │   ├── main.py               # FastAPI app, CORS, lifespan, health
│   │   ├── config.py             # Environment-driven settings
│   │   ├── database.py           # Engine, session, Base
│   │   ├── models.py             # SQLAlchemy models
│   │   ├── schemas.py            # Pydantic request/response schemas
│   │   ├── security.py           # Argon2 + JWT helpers
│   │   ├── dependencies.py       # Bearer auth dependencies
│   │   ├── seed.py               # Deterministic Furniro catalog
│   │   └── routers/              # auth, products, engagement, orders
│   ├── tests/                    # pytest integration suite
│   ├── requirements.txt          # Pinned backend dependencies
│   ├── pytest.ini
│   └── .env.example
├── docs/screenshots/             # Live 1440×900 product screenshots
├── scripts/ci_hygiene.py         # UTF-8/LF/BOM/whitespace/secret checks
├── .github/workflows/ci.yml      # 3-job GitHub Actions workflow
├── package.json                  # Frontend scripts + dependencies
└── README.md
```

## Quick Start (Local Development)

### Prerequisites

- Node.js 20+ (CI uses Node.js 22) and npm
- Python 3.12+ and pip

### 1) Backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

The API starts at `http://localhost:8000` (interactive docs at `http://localhost:8000/docs`). The deterministic Furniro catalog seeds automatically on startup when `SEED_DEMO_DATA=true`.

Optional manual seeding (for example after resetting the database):

```bash
cd backend
python -c "from app.database import Base, engine, SessionLocal; from app.seed import seed_products; Base.metadata.create_all(bind=engine); db=SessionLocal(); seed_products(db); db.close()"
```

### 2) Frontend

Open a second terminal at the repository root:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Ensure `.env.local` contains `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` for local auth and form submissions.

## Testing, Hygiene & CI/CD

Run all quality gates locally:

```bash
# 1) Repository hygiene (UTF-8, no BOM, LF endings, no trailing whitespace, no conflict markers, no secret patterns)
python scripts/ci_hygiene.py

# 2) Frontend checks
npm run lint
npm run typecheck
npm run build

# 3) Backend tests
cd backend
pytest
```

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs three required jobs on pushes and pull requests to `main`:

| Job | Checks |
|---|---|
| **Repository Hygiene** | `python scripts/ci_hygiene.py` |
| **Frontend Checks** | `npm ci` → `npm run lint` → `npm run typecheck` → `npm run build` |
| **Backend Tests** | Install pinned requirements → `pytest` against isolated test database |

## Security Architecture

- **Argon2 password hashing** via `pwdlib` — plaintext passwords are never stored or returned.
- **HS256 JWT access tokens** via PyJWT, signed with `JWT_SECRET_KEY` from environment configuration.
- **Production secret enforcement** — `APP_ENV=production` requires a strong `JWT_SECRET_KEY`; development/test fallback is only used when unset and never in production.
- **Bearer authentication headers** — protected routes validate token signature, type, and expiry; failures return `401` with `WWW-Authenticate: Bearer`.
- **Zero committed secrets** — only `.env.example` placeholders are tracked; `.env` files, databases, virtual environments, and caches are gitignored and scanned in CI.
- **Server-side order totals** — line items, unit prices, and totals are resolved from the backend catalog rather than trusting client-submitted amounts.
- **Generic auth errors** — sign-in failures return a consistent message to avoid leaking whether an email exists.
- **CORS allow-list** — backend origins are configured explicitly through `CORS_ORIGINS`.

## License & Author

Released under the [MIT License](./LICENSE).

**Author:** [Sohail AI Architect](https://github.com/Sohail-AI-Architect) — building practical, production-ready full-stack applications with clean architecture, automated verification, and polished user experiences.

---

<p align="center">Built with Next.js 15, FastAPI, TypeScript, Tailwind CSS, and GitHub Actions CI.</p>
