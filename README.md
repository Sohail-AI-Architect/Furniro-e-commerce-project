# Furniro - E-Commerce Furniture Storefront

[![CI](https://github.com/Sohail-AI-Architect/Furniro-e-commerce-project/actions/workflows/ci.yml/badge.svg)](https://github.com/Sohail-AI-Architect/Furniro-e-commerce-project/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://furniro-e-commerce-project.vercel.app)
[![Next.js 15](https://img.shields.io/badge/Next.js%2015-App%20Router-black?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](./LICENSE)

**Furniro** is a modern, responsive e-commerce furniture storefront built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**. It delivers a polished shopping experience with product browsing, cart, wishlist, comparison, checkout, blog pages, and a local-device demo auth flow.

**Live demo:** https://furniro-e-commerce-project.vercel.app

## Screenshots

| Home | Shop | Product |
|---|---|---|
| ![Home page](docs/screenshots/home.png) | ![Shop page](docs/screenshots/shop.png) | ![Product page](docs/screenshots/product.png) |

| Cart | Checkout | Blog |
|---|---|---|
| ![Cart page](docs/screenshots/cart.png) | ![Checkout page](docs/screenshots/checkout.png) | ![Blog page](docs/screenshots/blog.png) |

| Contact | Comparison | Wishlist |
|---|---|---|
| ![Contact page](docs/screenshots/contact.png) | ![Comparison page](docs/screenshots/comparison.png) | ![Wishlist page](docs/screenshots/wishlist.png) |

## Key Features

- **Storefront experience:** hero, category browsing, featured products, room inspiration, and gallery sections.
- **Catalog & product detail:** shop listing with filters/sorting/pagination UI, and dynamic product pages with gallery/variant actions.
- **Cart & checkout:** cart page + cart sidebar drawer, quantity updates, order summary, and checkout form flow.
- **Wishlist & comparison:** save products to wishlist and compare products side-by-side.
- **Content pages:** blog listing/detail, contact form/details, about page, and search.
- **Demo auth (local device):** Sign Up, Sign In, and Sign Out flow in the account menu (stored locally in the browser; no real backend/auth provider).
- **Responsive UI:** mobile, tablet, and desktop layouts with reusable components.

## Demo Auth Flow (Honest Local Demo)

The account menu supports a real UI flow for demo purposes:
- **Sign Up** with name, email, and password
- **Sign In** with email and password
- **Sign Out** (clears the local demo session)

> Note: This is a **local-device demo auth** implementation (browser `localStorage`) for portfolio/demo use. It does **not** use a backend, database, or production authentication provider.

## Routes (14)

| Route | Description |
|---|---|
| `/` | Home |
| `/about` | About Furniro |
| `/blog` | Blog listing |
| `/blog/[id]` | Blog post detail (dynamic) |
| `/cart` | Cart page |
| `/cart-sidebar` | Cart sidebar page |
| `/checkout` | Checkout |
| `/comparison` | Comparison page |
| `/contact` | Contact |
| `/product/[slug]` | Product detail (dynamic) |
| `/product-comparison` | Product comparison matrix |
| `/search` | Search |
| `/shop` | Shop/catalog |
| `/wishlist` | Wishlist |

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State:** React Context (cart, wishlist, comparison) + localStorage persistence
- **Data:** Static local product/blog data (`lib/`)
- **Deployment:** Vercel

## Local Setup

```bash
git clone https://github.com/Sohail-AI-Architect/Furniro-e-commerce-project.git
cd Furniro-e-commerce-project
npm install
npm run dev
```

Open http://localhost:3000.

### Environment Variables

No secrets are required for this static demo. See `.env.example` for an optional public site URL placeholder.

## Verified Checks

Local verification (run before push):

```bash
npm run lint
npm run typecheck
npm run build
```

Manual browser E2E (local demo auth):
- Sign Up -> Signed-in account menu (name/email visible, cart/wishlist counts)
- Cart & wishlist actions usable while signed in
- Sign Out -> returns to Sign In / Sign Up state

CI runs the same lint/typecheck/build checks on Node 22 (`.github/workflows/ci.yml`).

## Project Structure

```text
app/                 # App Router pages/routes
components/          # UI components (header, cart, auth menu, product cards, etc.)
lib/                 # Static product/blog data
public/              # Images and static assets
docs/screenshots/    # README screenshots
```

## License

MIT - see [LICENSE](./LICENSE).
