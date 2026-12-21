# GridWatch GH

**GridWatch GH** is a full-stack community web app built for Ghana where residents can report, confirm, and track power outages, check official or community advisories, and bookmark preparedness tips.

In basic terms, it turns everyday power updates into a shared local map and dashboard. From a hiring perspective, it shows end-to-end full-stack delivery: a responsive static frontend paired with a REST API backend, role-based workflows, real-time feed updates, and practical UX fallbacks.

---

## Why This Project Matters

Electricity disruptions affect daily routines, work, and backup power planning. GridWatch GH solves three practical problems:

- **Faster local visibility:** Residents can post `Outage`, `Low Voltage`, or `Restored` reports and tap **Confirm** so neighbours know an issue is real without a single-house trip.
- **Actionable context:** The dashboard combines area counts, simple duration estimates parsed from report notes, and backup runtime ranges (`Solar`, `Inverter`, `Power Bank`, `None`).
- **Trusted communication:** Moderators can verify reports, remove bad entries, and publish clear advisories without mixing them into casual feeds.

---

## How It Works (Frontend + Backend)

The app uses a **client-server architecture**—two separate layers that talk over the web using JSON:

- **Frontend (`gridwatch-gh-frontend`):** What people see and click (`index.html`, `auth.html`, `dashboard.html`, `reports.html`, `admin.html`, `style.css`, `main.js`). Built with HTML, CSS, and vanilla JavaScript with no heavy build step, it handles responsive layouts, Ghanaian area selection, publishing and editing advisories, account creation, live feed alerts of occurrences around the block, refreshes every 10 seconds, and local caching.
- **Backend (`gridwatch-gh-backend`):** The server-side REST API (Node.js/Express, typically hosted on Render) that acts as the shared source of truth for user accounts, reports, confirmations, advisories, bookmarks, and admin metrics.

### End-to-End Flow

1. A resident submits a report, edits their profile, or bookmarks a tip.
2. The frontend sends a `fetch` request to the matching `/api/*` endpoint.
3. The backend checks CORS, parses JSON, validates access/roles, and updates records.
4. The API returns JSON with a standard HTTP status code, and the frontend safely updates the screen and local storage.

---

## Key Features & Engineering Highlights

- **Role-Based Experience:** Regular users (`user`) land on `dashboard.html`; moderators (`admin`) access `admin.html` for stats, report verification/deletion, and advisory create/edit/delete tools.
- **Localized Input Handling:** Grouped Ghanaian neighbourhood dropdowns (Greater Accra, Ashanti/Kumasi, and other major cities) with a manual fallback so users in smaller areas aren't blocked.
- **Resilient UX:** Bookmark toggles update immediately in the UI and `localStorage` while syncing to the API; if a free-tier backend is asleep or unreachable during login, built-in demo accounts (`testuser@example.com` / `password123` and `admin@gridwatch.gh` / `admin123`) allow UI walkthroughs.
- **Responsive Design System:** Consistent green theme, CSS Grid/Flexbox layouts with a 2-column override for dense forms/metrics so cards never feel cramped, and a `768px` mobile breakpoint.
- **Defensive Rendering:** Escapes dynamic text before DOM insertion and uses a one-time `sessionStorage` message after logout.

---

## API Overview

| Area | Endpoints | Purpose |
| :--- | :--- | :--- |
| **Authentication & Profile** | `POST /api/register`, `POST /api/login`, `POST /api/reset-password`, `PUT /api/profile`, `PUT /api/password` | Accounts, sign-in, recovery, and profile updates |
| **Reports** | `GET /api/reports`, `POST /api/reports`, `POST /api/reports/:id/confirm`, `PATCH /api/reports/:id/verify`, `DELETE /api/reports/:id` | Reporting, filtering, confirmations, and moderation |
| **Advisories** | `GET /api/advisories`, `POST /api/advisories`, `DELETE /api/advisories/:id` | Official and community notices |
| **Bookmarks & Stats** | `GET /api/bookmarks`, `POST /api/bookmarks/toggle`, `GET /api/stats` | Saved tips and admin totals |

---

## Project Structure

```text
gridwatch-gh-frontend/          gridwatch-gh-backend/
├── index.html                  ├── server.js
├── auth.html                   ├── package.json
├── dashboard.html              ├── package-lock.json
├── reports.html              
├── admin.html                 
├── style.css                  
└── main.js                     
                      
