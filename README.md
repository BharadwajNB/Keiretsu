---

# Keiretsu

A proximity-based network for students and engineers to discover, connect, and collaborate with builders nearby.

https://keiretsu.vercel.app/

---

## Overview

Keiretsu helps you find technically strong people around you—on campus or within your locality—based on what they’re actually building and the skills they have. Instead of random networking, it enables targeted collaboration.

---

## Features

* Proximity-based discovery of developers
* Skill and tech-stack filtering
* Live map interface for exploring nearby builders
* Profile-based collaboration with availability signals

---

## Tech Stack

![Next.js](https://img.shields.io/badge/Next.js-Frontend-black)
![Supabase](https://img.shields.io/badge/Supabase-Backend-green)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-blue)
![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-Styling-38B2AC)
![Vercel](https://img.shields.io/badge/Vercel-Deployment-black?logo=vercel)
---

## Project Structure

```
keiretsu/
├── public/                 # Static assets, fonts, globe textures
├── src/
│   ├── app/                # Next.js App Router pages (map, chat, profile, requests, search)
│   ├── components/         # UI components grouped by feature
│   ├── hooks/              # Data hooks (profile, chat, geolocation, nearby users)
│   └── lib/                # Supabase clients, shared types, geo and skill helpers
├── supabase/migrations/    # Database schema and RLS policies
├── .env.example
├── package.json
└── README.md
```

---

## Setup

Clone the repository:

```
git clone https://github.com/BharadwajNB/Keiretsu.git
cd keiretsu
```

Install dependencies:

```
npm install
```

Copy the example env file and fill in your Supabase project URL and anon key:

```
cp .env.example .env.local
```

Run the development server:

```
npm run dev
```

Other scripts:

| Script | Purpose |
| --- | --- |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript type check (`tsc --noEmit`) |

---

## Database

Schema and policies are managed using Supabase migrations:

```
supabase/migrations/
```

---

## Notes

* Environment variables are not committed
* Only schema is tracked, no real user data
* Designed for campus-scale and local tech communities

---

## Author

Bharadwaj

---

