# CareConnect

A responsive elder-assistance and neighborhood-support app built with React, Vite, Express, Supabase, and Leaflet/OpenStreetMap.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

1. In VS Code, open this folder and run `npm.cmd install` in its terminal.
2. Copy `.env.example` to `.env`. Without Supabase keys the app runs in **demo mode**.
3. Start the frontend with `npm.cmd run dev`, then open the local URL Vite prints.
4. Optional: start the API in a second terminal with `npm.cmd run server` (or `npm.cmd start`).

### Demo accounts

Choose an account on the sign-in page. Demo sign-in does not require a password:

| Role | Email | Demo password |
| --- | --- | --- |
| Older adult | `lakshmi@careconnect.demo` | `Care2025!` |
| Family member | `arjun@careconnect.demo` | `Care2025!` |
| Volunteer | `meera@careconnect.demo` | `Care2025!` |
| Administrator | `admin@careconnect.demo` | `Care2025!` |

Demo data and actions are saved in this browser's local storage. Demo accounts, people, locations, request statuses, and notifications are **sample data**, not real people or live services. In demo mode, SOS displays an explicit notice and **does not send an alert**.

When Supabase is not configured, you can also create a normal account through “Create account.” That account is stored locally on this browser and is marked as a demo account. It can sign out and sign back in using the same email and password. Local accounts are not secure shared accounts and are not available on other devices.

## Configure Supabase

1. Create a Supabase project and apply [`supabase/schema.sql`](./supabase/schema.sql) in its SQL editor.
2. Enable email/password authentication. Keep public sign-up roles limited to older adult, volunteer, and family; only administrators should be granted by a trusted operator.
3. Add the project URL and anon/publishable key as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env`. The anon key is designed for public clients; never put the service-role key in a `VITE_` variable.
4. Add `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to the server environment. Keep the service-role key private. Set `APP_ORIGIN` to your deployed frontend origin.
5. Run the frontend and `npm.cmd run server`. Set `VITE_API_URL` to the API origin if it differs from the frontend origin.

Supabase Auth creates a user profile and starter elderly/volunteer profile via the SQL trigger. Row-level security protects the tables; volunteers must be verified by an administrator before accepting requests. The Express SOS endpoint verifies the caller's Supabase JWT, records a real alert, and adds in-app notifications for accepted family connections. Supabase Realtime is enabled for request and notification tables.

**SOS limitations:** Configure Supabase and run the API for database-backed SOS delivery. This app creates in-app notifications; it does not call emergency services or deliver SMS, email, push notifications, or phone calls. If the API or Supabase is not configured, it explicitly reports that no alert was sent. For immediate danger, call local emergency services.

## Included features

- Responsive, accessible role-aware dashboards for older adults, family, volunteers, and administrators.
- Request creation, search/filtering, status tracking, volunteer workflows, and cancellation.
- Consent-based browser geolocation and an OpenStreetMap/Leaflet community map.
- Medicine reminders, take/undo, family-sharing preference, notification center, and alert history.
- English/Kannada interface selection, browser speech-recognition commands, and light/dark themes.
- Voice commands work through supported browser speech recognition and are answered aloud with browser speech synthesis. Kannada recognition uses `kn-IN` and the English/Kannada interface is available. Spoken replies fall back to an available English voice when the device has no Kannada speech-synthesis voice. Typed Kannada commands are supported. Use an HTTPS or localhost page and allow microphone access for voice input.
- Supabase Auth, Postgres schema with row-level security, private profile fields, and an authenticated Express SOS endpoint.

External service limitations are shown in the interface: demo data is local-only, sample map pins/distances are illustrative, family invitations and photo uploads need additional integration, and Realtime notification delivery requires the user to be connected to the configured Supabase project.

## Commands

- `npm.cmd run dev` — Vite development server
- `npm.cmd run build` — production frontend build
- `npm.cmd run preview` — preview the production build
- `npm.cmd run server` — Express API (port 3001 by default)
