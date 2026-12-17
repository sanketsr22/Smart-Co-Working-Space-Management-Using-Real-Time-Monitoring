# WorkAtlas — Co-Working Space Web Platform

A centralized full-stack web platform enabling **freelancers, remote workers, startups, enterprises, and co-working space owners/managers** to discover, evaluate, compare, and book co-working spaces—while helping providers improve space utilization and reduce manual coordination through digital workflows.

## Technology Stack
- **Frontend**: HTML5, CSS3, JavaScript, **Next.js (App Router)**, **React.js**, **Tailwind CSS** (`client/`)
- **Backend**: **Node.js**, **Express.js** (`server/`)
- **Database**: **PostgreSQL** (`server/src/db/schema.sql`, `server/src/db/seed.js`)
- **Authentication**: **JWT** (`jsonwebtoken` + `bcryptjs`) & **OAuth 2.0** (Google & GitHub via `passport`)
- **Standalone Static Prototype**: Preserved in `prototype/index.html`

## Core Capabilities Mapped to Objectives
- **Discover & Book in One Platform**: Filter by number of persons, area size (sq ft), budget, district/location, workspace tier, provider brand, real-time availability, and amenities.
- **Smart Matching & Personalization**: Weighted 100-point scoring engine (`POST /api/spaces/match`) with transparent fit reasons & trade-offs, plus saved preference persistence (`PUT /api/auth/preferences`).
- **Compare Amenities Across Providers**: Side-by-side comparison matrix across multiple providers (`Meridian Spaces`, `Foundry Collective`, `Atelier Collective`, `Solis Workspaces`, `Nexus Commercial`, `HarborWork`, `Northgate Workplaces`).
- **Real-Time Availability & Utilization**: Live open unit counts (`available_units / total_units`) and `utilization_pct` updated atomically on bookings and cancellations.
- **Expectation Alignment & Provider Portal**: Structured booking expectations (layout, network/VLAN, access schedule, onboarding notes) plus a **Provider Portal** for space owners/managers to track utilization, publish listings (`POST /api/spaces`), adjust live availability (`PATCH /api/spaces/:id/availability`), and reply digitally (`PATCH /api/bookings/:id/respond`).

## Quick Start

### 1. Start PostgreSQL
Using Docker:
```bash
docker compose up -d
```

### 2. Configure Environment Variables
```bash
copy server\.env.example server\.env
copy client\.env.example client\.env.local
```

### 3. Install Dependencies, Migrate & Seed Database
```bash
npm run install:all
npm run db:seed
```
Seeded demo accounts:
- **Workspace Seeker**: `demo@workatlas.io` / `DemoPass123!`
- **Space Owner / Manager**: `manager@workatlas.io` / `DemoPass123!`

### 4. Run Development Servers
```bash
npm run dev:server   # Express API on http://localhost:5000
npm run dev:client   # Next.js frontend on http://localhost:3000
```
