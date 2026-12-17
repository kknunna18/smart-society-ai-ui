# Smart Society UI — redesigned edition

A responsive Angular 22 frontend for the Smart Society Spring Boot APIs.

## What's refreshed

- New community-focused sign-in experience with a responsive architectural illustration.
- Dark, compact workspace navigation with clearer grouping and active-route states.
- New dashboard hierarchy with community snapshot metrics, quick actions and Smart Society AI entry point.
- Updated visual language across feature pages: forest-green palette, softer surfaces, clearer tables, forms, cards and responsive spacing.
- Preserved the existing Angular routes, API service methods, JWT interceptor, society context, and backend endpoint contracts.
- Disabled Angular/Vite dependency prebundling in the `start` script to avoid the native Vite optimizer allocation failure encountered in the previous setup.

## Run locally

Requirements: Node.js compatible with Angular 22 (for example Node 24.19.0) and npm.

```powershell
npm install
npm start
```

Open `http://localhost:4200`.

The dev proxy forwards `/api` and `/actuator` to `http://localhost:8080`. Start the Spring Boot backend separately.

## Build

```powershell
npm run build
```

## Existing backend integration retained

The UI continues to use the existing API routes for authentication, societies, apartments, residents, payments, knowledge upload/query, AI chat, AI payment confirmation and AI audit. No new backend endpoints or fake data feeds were introduced by this visual refresh.

Please confirm that the currently running backend accepts `societyId` in the AI chat request, as noted in the original integration README. The original uploaded backend ZIP was an earlier snapshot of that DTO.

## Security note

The current frontend stores the JWT in `sessionStorage`, matching the existing integration. For production, consider an HttpOnly, Secure, SameSite cookie-backed session/BFF design, add a strict Content Security Policy, and serve the application only over HTTPS.

## Build verification

The source package and ZIP integrity were checked in the generation environment. A full Angular build could not be run here because dependency installation timed out; please run `npm install` and `npm run build` in your local environment and share any compiler output if a follow-up fix is needed.
