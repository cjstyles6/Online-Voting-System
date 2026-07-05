# Online Voting System

Premium student election platform built with React, Vite, JavaScript, Supabase, Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod, Lucide React, Recharts, and Framer Motion.

This repository currently contains the base architecture only. UI screens and feature workflows are intentionally not implemented yet.

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and add your Supabase project URL and publishable key.

3. Start the dev server:

   ```bash
   npm run dev
   ```

## Folder Structure

```text
src/
  app/                 App composition, providers, and router setup.
  assets/              Static app assets such as images, logos, and icons.
  config/              Environment and application configuration.
  constants/           Shared constants for roles, routes, query keys, and app metadata.
  features/            Feature-based modules for each voting-system domain.
  hooks/               Shared hooks that are used across multiple features.
  layouts/             Reusable route layouts for auth, public, and protected areas.
  lib/                 Third-party clients and low-level library setup.
  services/            Cross-feature service wrappers, including Supabase services.
  styles/              Global CSS and Tailwind entry styles.
  utils/               Shared utility functions.
```

## Feature Modules

Each folder under `src/features` owns its domain-specific components, hooks, schemas, services, and route metadata. This keeps business logic close to the feature while preventing large, tangled page components.

- `auth`: Authentication flows and validation.
- `dashboard`: Role-aware dashboard entry points.
- `elections`: Election lifecycle management.
- `positions`: Election office and position setup.
- `candidates`: Candidate profiles and applications.
- `voting`: Ballot and vote-casting workflows.
- `results`: Tallying and visual result summaries.
- `users`: User and role management.
- `audit-logs`: Administrative traceability and activity history.
- `settings`: System configuration.
- `ai`: Reserved for future AI-assisted features.

## Routing

Routes are centralized in `src/app/router`. Route constants live in `src/constants/routes.js`, while reusable route guards live in `src/app/router/guards`.

Protected routes verify a Supabase session. Role-based routes read roles from `user.app_metadata.role`, not user-editable metadata.

