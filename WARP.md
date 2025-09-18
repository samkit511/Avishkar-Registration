# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Development Commands

### Core Development
- `npm run dev` - Start Vite development server (http://localhost:5173)
- `npm run build` - TypeScript compilation and production build
- `npm run preview` - Preview production build locally
- `npm run lint` - Lint TypeScript/React code with ESLint

### Testing
- `npm run test:e2e` - Run all Playwright end-to-end tests
- `npx playwright test` - Run specific Playwright test files
- `npx playwright test --headed` - Run tests with browser UI visible
- `npx playwright show-report` - View HTML test report
- `npx playwright install` - Install required browser binaries

### Single Test Execution
- `npx playwright test tests/registration.spec.ts` - Run registration tests only
- `npx playwright test tests/admin-rbac.spec.ts` - Run admin access tests only
- `npx playwright test --grep "TC-01"` - Run specific test case by pattern

## Project Architecture

### Tech Stack Overview
This is a **React 18 + TypeScript + Vite** application using:
- **Tailwind CSS v4** via `@tailwindcss/postcss` for styling
- **Supabase** for authentication and data storage
- **React Router v7** for client-side routing
- **React Hook Form + Zod** for form validation
- **Playwright** for end-to-end testing

### Authentication System
The application implements a **dual authentication approach**:

1. **Local Development Auth** (`src/lib/auth.ts`):
   - JWT-based session management with activity monitoring
   - Default users: `sam@gmail.com` and `admin@avishkar.com` (password: `admin123`)
   - 30-minute inactivity timeout with automatic logout
   - Role-based access control (admin/user roles)

2. **Production Supabase Auth** (`src/lib/supabaseClient.ts`):
   - Configured via `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
   - Falls back to dummy values if environment variables not set

### Directory Structure & Key Components

#### Core Application Files
- `src/main.tsx` - Application entry point with ThemeProvider (default: dark theme)
- `src/App.tsx` - Main router configuration with consistent Header/Footer layout
- `src/contexts/AuthContext.tsx` - Authentication state management with activity monitoring

#### Component Organization
- `src/components/` - Reusable UI components and admin utilities
- `src/pages/` - Route-level page components (Home, Register, Login, Dashboard, Alumni)
- `src/lib/` - Core services (auth, Supabase client, utilities)
- `src/styles/` - CSS files including image optimization styles

#### Authentication Flow
The app uses `AdminRoute` wrapper to protect admin-only routes (`/admin`). All routes maintain consistent layout with Header/Footer except for authentication redirects.

### Data Model & Requirements

#### Student Registration System
Based on the SRS specification, this system manages:
- **Student profiles** with comprehensive data (ID, contact, academic info, membership type)
- **Multi-step approval workflow** (Pending → Active/Inactive status)
- **File uploads** for student photos and ID cards
- **Role-based access** (Admin, Staff, Reviewer, Student permissions)
- **Audit logging** for all data modifications

#### Database Schema (Supabase Tables)
- `students` - Core student information with soft delete support
- `departments`, `programs`, `campuses` - Lookup tables for dropdowns
- `audit_logs` - Track all changes with user/timestamp/before-after data

### Testing Strategy

#### Playwright E2E Tests
Tests are located in `tests/` and use environment variables for credentials:
- `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD` - Admin login testing
- `E2E_STUDENT_EMAIL` / `E2E_STUDENT_PASSWORD` - Student role testing

Test files automatically skip when required environment variables are missing.

#### Test Patterns
- **Registration flow** (`tests/registration.spec.ts`) - Tests complete student registration with file uploads
- **RBAC testing** (`tests/admin-rbac.spec.ts`) - Validates admin access controls
- **Dynamic skip logic** - Tests skip gracefully if database is empty or credentials missing

### Environment Configuration

#### Required Environment Variables
```env
VITE_SUPABASE_URL="your-supabase-project-url"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
```

The application includes fallback handling for missing Supabase configuration, allowing development with local authentication.

### Development Workflow

#### Local Development Setup
1. Copy `.env.example` to `.env` and configure Supabase credentials
2. Run `npm install` to install dependencies
3. Use `npm run dev` for development server with hot reload
4. Access admin features using default credentials during development

#### Testing Workflow
- Ensure browsers installed: `npx playwright install`
- Set test environment variables for full E2E coverage
- Use `npm run test:e2e` for complete test suite
- Check `playwright-report/index.html` for detailed test results

### Key Development Notes

#### Tailwind CSS v4 Setup
- Uses PostCSS plugin configuration in `postcss.config.js`
- Global styles imported in `src/index.css`
- Restart dev server if styles don't appear, hard-refresh browser

#### File Upload Handling
- Uses `react-dropzone` for student photo and ID card uploads
- Test files located in `tests/assets/dummy.png` for E2E testing
- Supports drag-and-drop and click-to-upload interactions

#### State Management Pattern
- **AuthContext** provides global authentication state
- **Activity monitoring** automatically tracks user engagement
- **Session management** handles token refresh and inactivity timeouts
- Local storage used for session persistence
