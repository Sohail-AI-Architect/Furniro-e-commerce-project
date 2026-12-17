# Furniro — Modern Furniture E-Commerce Store

[![CI](https://github.com/Sohail-AI-Architect/Furniro-e-commerce-project/actions/workflows/ci.yml/badge.svg)](https://github.com/Sohail-AI-Architect/Furniro-e-commerce-project/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://furniro-e-commerce-project.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](./LICENSE)

Furniro is a modern furniture storefront demo built with Next.js and TypeScript. It showcases a polished e-commerce UX: product browsing, cart, wishlist, comparison, demo checkout flow, and a local demo account/session experience.

**Live demo:** https://furniro-e-commerce-project.vercel.app

## What It Solves

**Problem:** E-commerce portfolio demos often look like static templates and miss real shopping interactions.

**Solution:** Furniro provides an end-to-end storefront experience with interactive product flows (shop/cart/wishlist/compare/checkout), responsive UI polish, theme support, and deployment-ready quality checks.

## Screenshots

| Home (Light) | Home (Dark) | Shop |
|---|---|---|
| ![Home](docs/screenshots/home.png) | ![Home dark](docs/screenshots/home-dark.png) | ![Shop](docs/screenshots/shop.png) |

| Cart (Dark) |
|---|
| ![Cart](docs/screenshots/cart.png) |

## Key Features

- **Storefront UX:** home, shop, product details, blog, contact pages.
- **Commerce interactions:** cart, wishlist, product comparison, checkout flow (demo).
- **Demo account session:** local demo sign-in/account menu (no real backend auth).
- **Dark/Light theme toggle:** system preference + `localStorage` persistence.
- **Responsive UI polish:** mobile-friendly layout, smooth interactions, `prefers-reduced-motion` support.
- **SEO/Sharing:** metadata + OpenGraph/Twitter image.

## Architecture

```mermaid
flowchart LR
  U[User Browser] --> UI[Next.js App Router UI]
  UI --> SHOP[Shop/Product Pages]
  UI --> CART[Cart Provider]
  UI --> WISH[Wishlist Provider]
  UI --> CMP[Comparison Provider]
  UI --> AUTH[Demo Account Menu\nlocalStorage session]
  CART --> LS[(Browser localStorage)]
  WISH --> LS
  AUTH --> LS
  UI --> SEO[Metadata / OG / Public Assets]
```

## Tech Stack

- **Frontend:** Next.js 15, React 19, TypeScript
- **Styling:** Tailwind CSS
- **State:** React context providers (cart/wishlist/comparison) + localStorage persistence
- **CI:** GitHub Actions

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

See `.env.example` for optional/public configuration placeholders (no secrets required for the demo).

## Verification

```bash
npm run lint
npm run typecheck
npm run build
```

## Security / Demo Notes

- This is a **demo storefront** (no real payments/backend order processing).
- Demo account/session is local-browser only (localStorage), not production authentication.
- No secrets committed; `.env.example` provided.

## License

MIT — see [LICENSE](./LICENSE).
