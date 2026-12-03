# Shiva Rai — Portfolio & Backend CMS

Clean personal portfolio website built with **React**, **Tailwind CSS**, **Express**, and **Node SQLite** (`node:sqlite`), pre-populated with Shiva Rai's details and backed by a full Admin CMS at `/admin`.

## Features
- **Clean Sidebar & Tabbed Portfolio**:
  - Persistent profile sidebar with avatar, contact details (`Email`, `Phone`, `Birthday`, `Location`), social links, printable/PDF resume button, and quick link to `/admin`.
  - Clean tab navigation for **About** (bio, "What I Do" services, categorized skills), **Resume** (experience & education timelines), **Projects** (category filters + detailed project modal), and **Contact** (location map + working contact form).
- **Full Backend CMS (`/admin`)**:
  - Edit Profile, Bio, Contact details, Map embed, and upload Avatar or Resume PDF.
  - Manage Projects, Skills, Services, Work Experience, Education, and Social links.
  - Contact Form Inbox to read, mark read/unread, or delete messages.
  - Change Admin password or restore default seeded data.

## Quick Start
```bash
npm install
npm run dev
```
- Frontend: `http://localhost:5173`
- Admin CMS: `http://localhost:5173/admin` (default password: `shiva-admin`, configurable via `ADMIN_PASSWORD`)
- Backend API: `http://localhost:5000`

## Production Build
```bash
npm run build
npm start
```
In production, Express serves both the API and the compiled `dist/` frontend on port `5000` (or `PORT`).
