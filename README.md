<div align="center">

<img src="docs/preview.png" alt="Shiva Rai — portfolio screenshot" width="880" />

# Shiva Rai — 3D Portfolio & CMS

A personal portfolio for a full-stack developer with a built-in, database-backed
admin CMS. One Node process serves the API, uploaded files and the React app —
no third-party CMS, no external database.

[![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A522.13-5fa04e?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Live:** https://shiva-rai-portfolio.onrender.com &nbsp;·&nbsp; **Admin:** https://shiva-rai-portfolio.onrender.com/admin

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/shivarai28/portfolio)

</div>

---

## Highlights

- **Single-page portfolio** with a persistent profile sidebar and tabbed sections:
  **About**, **Projects**, **Experience** and **Contact**.
- **Projects** grid with category filters and a detail modal for each project.
- **Printable resume** built from the same data as the site (browser print → PDF).
- **Working contact form** that writes to the database, plus an inline map.
- **Full admin CMS at `/admin`** — edit every part of the site without touching code:
  profile, bio, contact details, social links, projects, skills, services,
  work experience, education, avatar and resume uploads, and a message inbox.
- **Secure-by-default auth** — scrypt password hashing and signed JWT session tokens.
- **Zero-dependency database** — Node's built-in SQLite (`node:sqlite`), auto-created
  and seeded on first run.
- **One process in production** — Express serves the REST API, `/uploads` and the
  compiled SPA, including the `/admin` route.

## Tech stack

| Layer      | Technology                                                       |
| ---------- | ---------------------------------------------------------------- |
| Frontend   | React 18, React Router 7, Vite 6, Tailwind CSS 4, Lucide icons   |
| Backend    | Node.js 22, Express 4, `node:sqlite` (built-in), Multer uploads  |
| Auth       | scrypt password hashing, HMAC-signed JWT (7-day expiry)          |
| Styling    | Tailwind CSS v4 via `@tailwindcss/vite`, Inter / Space Grotesk   |
| Tooling    | npm, concurrently, Vite build                                     |

## Architecture

```text
Browser
├── /              → React SPA (built into dist/, served by Express in production)
├── /admin         → same SPA, admin CMS screens (JWT-protected API calls)
├── /api/*         → Express REST API (JSON)
└── /uploads/*     → static files: avatar images and resume PDFs

Express (server/index.js)
└── node:sqlite → server/data/portfolio.db   (WAL mode, auto-seeded)
```

In development, Vite runs on `:5173` and proxies `/api` and `/uploads` to the API
on `:5000`, so there is only one origin to think about.

## Getting started

### Prerequisites

- **Node.js 22.13 or newer** — required for the built-in `node:sqlite` module.
- npm (bundled with Node).

### Install and run

```bash
git clone git@github.com:shivarai28/portfolio.git
cd portfolio
npm install
cp .env.example .env    # optional, but recommended
npm run dev
```

| URL                        | What it is                          |
| -------------------------- | ----------------------------------- |
| http://localhost:5173      | Portfolio (Vite dev server)         |
| http://localhost:5173/admin| Admin CMS                           |
| http://localhost:5000      | API server (`/api/health` to check) |

The database is created and seeded automatically on first start. The default admin
password is **`shiva-admin`** unless you set `ADMIN_PASSWORD` in `.env` before the
first run — change it from **Admin → Security** as soon as you log in.

### Production build

```bash
npm run build     # compiles the SPA into dist/
npm start         # Express serves dist/ + the API on PORT (default 5000)
```

## Environment variables

Copy `.env.example` to `.env` and adjust as needed. Nothing is required for local
development.

| Variable        | Default                  | Purpose                                                                 |
| --------------- | ------------------------ | ----------------------------------------------------------------------- |
| `PORT`          | `5000`                   | Port for the Express server (API and, in production, the SPA).           |
| `JWT_SECRET`    | dev fallback             | Secret used to sign admin session tokens. **Set this in production.**   |
| `ADMIN_PASSWORD`| `shiva-admin`            | Initial admin password, applied only when the database is first seeded.  |
| `DATA_DIR`      | `server/data`            | Directory for the SQLite file. Point at a persistent volume in the cloud.|
| `UPLOADS_DIR`   | `server/uploads`         | Directory for uploaded avatars and resume PDFs.                          |

`.env`, the SQLite database and uploads are all git-ignored — the repo never
contains secrets or personal data files.

## Scripts

| Command         | Description                                                        |
| --------------- | ------------------------------------------------------------------ |
| `npm run dev`   | Run the API and the Vite dev server together (recommended).        |
| `npm run server`| Run only the Express API on `:5000`.                               |
| `npm run client`| Run only the Vite dev server on `:5173`.                           |
| `npm run build` | Build the production SPA into `dist/`.                             |
| `npm start`     | Serve the built app and API from one process (production only).    |

## Project structure

```text
portfolio/
├── server/
│   ├── index.js        # Express app: routes, uploads, static serving
│   ├── db.js           # schema, queries, auto-seeding (node:sqlite)
│   ├── auth.js         # scrypt hashing, JWT sign/verify, requireAdmin
│   └── seedData.js     # default content
├── src/
│   ├── pages/          # PortfolioPage, AdminPage
│   ├── components/
│   │   ├── portfolio/  # project modal, printable resume
│   │   └── admin/      # tabs for each CMS section
│   ├── lib/            # API client, icon registry
│   └── index.css       # Tailwind entry point and design tokens
├── docs/preview.png    # screenshot used in this README
├── index.html
└── vite.config.js
```

## API overview

All admin routes require `Authorization: Bearer <token>` and are prefixed with
`/api/admin`.

| Method            | Endpoint                          | Auth | Description                          |
| ----------------- | --------------------------------- | :--: | ------------------------------------ |
| `GET`             | `/api/health`                     |  –   | Health check                         |
| `GET`             | `/api/portfolio`                  |  –   | Full public portfolio payload        |
| `POST`            | `/api/messages`                   |  –   | Submit the contact form              |
| `POST`            | `/api/auth/login`                 |  –   | Exchange password for a JWT          |
| `GET`             | `/api/auth/verify`                |  ✓   | Check the current session            |
| `POST`            | `/api/auth/change-password`       |  ✓   | Change the admin password            |
| `PUT`             | `/api/admin/profile`              |  ✓   | Update profile, bio and contact info |
| `GET/POST`        | `/api/admin/{collection}`         |  ✓   | List / create items                  |
| `PUT/DELETE`      | `/api/admin/{collection}/:id`     |  ✓   | Update / delete an item              |
| `POST`            | `/api/admin/upload`               |  ✓   | Upload avatar image or resume PDF    |
| `GET`             | `/api/admin/messages`             |  ✓   | Contact-form inbox                   |
| `PATCH/DELETE`    | `/api/admin/messages/:id`         |  ✓   | Mark read/unread, or delete a message|
| `POST`            | `/api/admin/reset-seed`           |  ✓   | Restore the default seeded content   |

`{collection}` is one of `projects`, `skills`, `services`, `experience`,
`education`, `socials`.

## Data & persistence

Content lives in a single SQLite file, `server/data/portfolio.db` (plus WAL
sidecars). The schema is created automatically and seeded with default content
only when the database is empty, so restarts never overwrite your edits.

For cloud hosting with an ephemeral filesystem, mount a volume and set both
`DATA_DIR` and `UPLOADS_DIR` to paths inside it. Otherwise the database and
uploaded files reset on every deploy.

## Deployment

The repo ships a `render.yaml` blueprint, so the live site can be recreated in one
click from the button at the top of this file.

1. Set `JWT_SECRET` (and optionally `ADMIN_PASSWORD`) in the host's environment.
2. Attach a persistent volume and point `DATA_DIR` / `UPLOADS_DIR` at it.
3. Build and run:

   ```bash
   npm ci
   npm run build
   npm start
   ```

4. Make sure the host routes all paths to the process (the server already falls
   back to `index.html` for SPA routes), and expose `PORT`.

This works as-is on Railway, Render, Fly.io, a VPS behind Nginx, or any container
host that runs Node 22.13+.

> **Note on the free Render tier:** free web services sleep after 15 minutes of
> inactivity and have an ephemeral filesystem, so CMS edits and uploaded files
> reset on restart. The site itself always comes back with the content in
> `server/seedData.js`. For durable edits, attach a paid disk or host on a VPS.

## Security notes

- Passwords are hashed with `scrypt` and a random per-user salt; comparison is
  constant-time.
- Session tokens are HMAC-SHA256 signed JWTs, valid for 7 days.
- Admin API routes are guarded by `requireAdmin`; public routes are read-only.
- Uploads are size-limited to 10 MB and restricted to images and PDFs.
- There is no rate limiting on the public contact form — add one at the proxy
  layer if the site gets abusive traffic.

## Author

**Shiva Rai** — Full Stack Developer, Bhopal, India

- GitHub: [@shivarai28](https://github.com/shivarai28)
- LinkedIn: [in/shiva-rai](https://linkedin.com/in/shiva-rai)
- Email: [shivarai9098@gmail.com](mailto:shivarai9098@gmail.com)

## License

Released under the [MIT License](LICENSE).
