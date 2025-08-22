# AVISHKAR Registration (GD Goenka University)

A Vite + React + TypeScript web app for registering students to the AVISHKAR Center of Innovation & Incubation at GD Goenka University. Tailwind CSS v4 for styling, Supabase for authentication and storage, and Playwright for E2E tests.

## Tech Stack
- React 18, TypeScript, React Router
- Tailwind CSS v4 (via `@tailwindcss/postcss`)
- Supabase JS SDK (`@supabase/supabase-js`)
- Playwright for end-to-end tests
- Vite build tool

## Getting Started

1) Prerequisites
- Node.js 18+ and npm

2) Install dependencies
```bash
npm install
```

3) Environment variables
- Copy `.env.example` to `.env` and fill values.
- Typical keys for Supabase:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`

4) Run dev server
```bash
npm run dev
```
The app will start on a Vite port (e.g., http://localhost:5173/).

5) Production build & preview
```bash
npm run build
npm run preview
```

## Available Scripts
Defined in `package.json`:
- `npm run dev` — Start Vite dev server
- `npm run build` — Type-check and build production assets
- `npm run preview` — Preview the production build locally
- `npm run lint` — Lint TypeScript/React sources
- `npm run test:e2e` — Run Playwright tests

## Project Structure
```
App/
├─ public/                # Static assets (served at root)
├─ src/
│  ├─ components/
│  │  ├─ layout/
│  │  │  ├─ Header.tsx   # App header (uses av_logo.svg)
│  │  │  └─ Footer.tsx
│  │  └─ ui/              # Reusable UI components
│  ├─ contexts/
│  │  └─ AuthContext.tsx  # Auth provider using Supabase
│  ├─ lib/
│  │  ├─ supabaseClient.ts# Supabase client initialization
│  │  └─ utils.ts
│  ├─ pages/
│  │  ├─ Home.tsx
│  │  ├─ Login.tsx
│  │  ├─ Register.tsx
│  │  └─ Dashboard.tsx
│  ├─ index.css           # Tailwind imports + base styles
│  └─ main.tsx            # App bootstrap
├─ tests/
│  ├─ admin-rbac.spec.ts
│  ├─ registration.spec.ts
│  └─ assets/
│     └─ dummy.png
├─ playwright.config.ts
├─ index.html             # Favicon set to /av_logo.svg
├─ av_logo.svg            # AVISHKAR logo (SVG)
├─ package.json
└─ README.md
```

## Styling (Tailwind v4)
- PostCSS plugin: `@tailwindcss/postcss` (configured in `postcss.config.js`).
- Global CSS: `src/index.css` imports Tailwind and includes minimal fallbacks.
- If styles do not appear, restart the dev server and hard-refresh the browser.

## Authentication (Supabase)
- Configure credentials via `.env`.
- Client setup lives in `src/lib/supabaseClient.ts`.
- Auth context/provider: `src/contexts/AuthContext.tsx`.

## Testing (Playwright)
- Ensure browsers are installed: `npx playwright install`
- Run all tests: `npm run test:e2e`
- Default config in `playwright.config.ts`.

## Accessibility & Performance
- SVG logo (`av_logo.svg`) provides crisp rendering at all sizes.
- Header is responsive and optimized for readability.

## Contributing
- Create a feature branch off `main`.
- Keep commits scoped and descriptive.
- Run lint and tests before pushing.

## License
This project is intended for educational and institutional use by GD Goenka University / AVISHKAR.
