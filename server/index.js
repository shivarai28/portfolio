import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { db, getFullPortfolio, seedDatabase } from './db.js';
import { hashPassword, requireAdmin, signToken, verifyPassword } from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(__dirname, 'uploads');
const DIST_DIR = path.resolve(__dirname, '..', 'dist');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40);
    cb(null, `${Date.now()}-${base || 'file'}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.pdf'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Only image files and PDF resumes are allowed.'));
  },
});

/** Helper to wrap route handlers with consistent error responses. */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// --- Health & Public Portfolio API ---

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/portfolio', (_req, res) => {
  res.json(getFullPortfolio());
});

app.post(
  '/api/messages',
  asyncHandler((req, res) => {
    const fullname = String(req.body?.fullname || '').trim();
    const email = String(req.body?.email || '').trim();
    const message = String(req.body?.message || '').trim();

    if (!fullname || !email || !message) {
      return res
        .status(400)
        .json({ error: 'Full name, email, and message are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const result = db
      .prepare('INSERT INTO messages (fullname, email, message) VALUES (?, ?, ?)')
      .run(fullname, email, message);

    res.status(201).json({
      id: Number(result.lastInsertRowid),
      message: 'Message received! Thank you for reaching out.',
    });
  })
);

// --- Auth API ---

app.post(
  '/api/auth/login',
  asyncHandler((req, res) => {
    const password = String(req.body?.password || '');
    const admin = db.prepare('SELECT * FROM admin_settings WHERE id = 1').get();
    if (!admin || !verifyPassword(password, admin.password_salt, admin.password_hash)) {
      return res.status(401).json({ error: 'Invalid admin password.' });
    }
    const token = signToken({ role: 'admin' });
    res.json({ token });
  })
);

app.get('/api/auth/verify', requireAdmin, (_req, res) => {
  res.json({ authenticated: true });
});

app.post(
  '/api/auth/change-password',
  requireAdmin,
  asyncHandler((req, res) => {
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');
    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ error: 'New password must be at least 6 characters.' });
    }

    const admin = db.prepare('SELECT * FROM admin_settings WHERE id = 1').get();
    if (!admin || !verifyPassword(currentPassword, admin.password_salt, admin.password_hash)) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    const { hash, salt } = hashPassword(newPassword);
    db.prepare(
      'UPDATE admin_settings SET password_hash = ?, password_salt = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1'
    ).run(hash, salt);

    res.json({ ok: true, message: 'Admin password updated.' });
  })
);

// --- Protected Admin Profile & Scene Settings ---

app.put(
  '/api/admin/profile',
  requireAdmin,
  asyncHandler((req, res) => {
    const current = getFullPortfolio().profile;
    const body = req.body || {};

    const name = String(body.name ?? current.name).trim();
    const role = String(body.role ?? current.role).trim();
    const tagline = String(body.tagline ?? current.tagline).trim();
    const aboutParagraphs = Array.isArray(body.aboutParagraphs)
      ? body.aboutParagraphs.map((p) => String(p).trim()).filter(Boolean)
      : current.aboutParagraphs;
    const avatarUrl = String(body.avatarUrl ?? current.avatarUrl).trim();
    const email = String(body.email ?? current.email).trim();
    const phone = String(body.phone ?? current.phone).trim();
    const birthday = String(body.birthday ?? current.birthday).trim();
    const location = String(body.location ?? current.location).trim();
    const resumeUrl = String(body.resumeUrl ?? current.resumeUrl).trim();
    const mapEmbedUrl = String(body.mapEmbedUrl ?? current.mapEmbedUrl).trim();
    const sceneConfig = {
      ...current.sceneConfig,
      ...(body.sceneConfig && typeof body.sceneConfig === 'object' ? body.sceneConfig : {}),
    };

    if (!name || !role) {
      return res.status(400).json({ error: 'Name and role are required.' });
    }

    db.prepare(`
      UPDATE profile SET
        name = ?, role = ?, tagline = ?, about_paragraphs = ?, avatar_url = ?,
        email = ?, phone = ?, birthday = ?, location = ?, resume_url = ?,
        map_embed_url = ?, scene_config = ?
      WHERE id = 1
    `).run(
      name,
      role,
      tagline,
      JSON.stringify(aboutParagraphs),
      avatarUrl,
      email,
      phone,
      birthday,
      location,
      resumeUrl,
      mapEmbedUrl,
      JSON.stringify(sceneConfig)
    );

    res.json(getFullPortfolio().profile);
  })
);

// --- Protected File Upload ---

app.post('/api/admin/upload', requireAdmin, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }
  res.status(201).json({
    url: `/uploads/${req.file.filename}`,
    filename: req.file.originalname,
  });
});

// --- Generic CRUD helper for flat collections ---

function registerCrudRoutes(basePath, table, fields, mapInput) {
  app.post(
    basePath,
    requireAdmin,
    asyncHandler((req, res) => {
      const data = mapInput(req.body || {});
      const cols = fields.map((f) => f.col).join(', ');
      const placeholders = fields.map(() => '?').join(', ');
      const values = fields.map((f) => data[f.key]);
      const result = db
        .prepare(`INSERT INTO ${table} (${cols}) VALUES (${placeholders})`)
        .run(...values);
      res.status(201).json({ id: Number(result.lastInsertRowid), ...data });
    })
  );

  app.put(
    `${basePath}/:id`,
    requireAdmin,
    asyncHandler((req, res) => {
      const id = Number(req.params.id);
      const existing = db.prepare(`SELECT id FROM ${table} WHERE id = ?`).get(id);
      if (!existing) return res.status(404).json({ error: 'Item not found.' });

      const data = mapInput(req.body || {});
      const assignments = fields.map((f) => `${f.col} = ?`).join(', ');
      const values = [...fields.map((f) => data[f.key]), id];
      db.prepare(`UPDATE ${table} SET ${assignments} WHERE id = ?`).run(...values);
      res.json({ id, ...data });
    })
  );

  app.delete(
    `${basePath}/:id`,
    requireAdmin,
    asyncHandler((req, res) => {
      const id = Number(req.params.id);
      const result = db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
      if (result.changes === 0) return res.status(404).json({ error: 'Item not found.' });
      res.json({ ok: true });
    })
  );
}

registerCrudRoutes(
  '/api/admin/services',
  'services',
  [
    { key: 'title', col: 'title' },
    { key: 'description', col: 'description' },
    { key: 'icon', col: 'icon' },
    { key: 'sortOrder', col: 'sort_order' },
  ],
  (b) => {
    const title = String(b.title || '').trim();
    const description = String(b.description || '').trim();
    if (!title || !description) throw Object.assign(new Error('Title and description required.'), { status: 400 });
    return {
      title,
      description,
      icon: String(b.icon || 'Code2').trim(),
      sortOrder: Number(b.sortOrder) || 0,
    };
  }
);

registerCrudRoutes(
  '/api/admin/skills',
  'skills',
  [
    { key: 'name', col: 'name' },
    { key: 'category', col: 'category' },
    { key: 'level', col: 'level' },
    { key: 'color', col: 'color' },
    { key: 'sortOrder', col: 'sort_order' },
  ],
  (b) => {
    const name = String(b.name || '').trim();
    const category = String(b.category || 'General').trim();
    if (!name) throw Object.assign(new Error('Skill name required.'), { status: 400 });
    return {
      name,
      category,
      level: Math.min(100, Math.max(1, Number(b.level) || 80)),
      color: String(b.color || '#38bdf8').trim(),
      sortOrder: Number(b.sortOrder) || 0,
    };
  }
);

registerCrudRoutes(
  '/api/admin/experience',
  'experience',
  [
    { key: 'role', col: 'role' },
    { key: 'company', col: 'company' },
    { key: 'period', col: 'period' },
    { key: 'description', col: 'description' },
    { key: 'sortOrder', col: 'sort_order' },
  ],
  (b) => {
    const role = String(b.role || '').trim();
    const company = String(b.company || '').trim();
    const period = String(b.period || '').trim();
    if (!role || !company) throw Object.assign(new Error('Role and company required.'), { status: 400 });
    return {
      role,
      company,
      period,
      description: String(b.description || '').trim(),
      sortOrder: Number(b.sortOrder) || 0,
    };
  }
);

registerCrudRoutes(
  '/api/admin/education',
  'education',
  [
    { key: 'institution', col: 'institution' },
    { key: 'period', col: 'period' },
    { key: 'degree', col: 'degree' },
    { key: 'sortOrder', col: 'sort_order' },
  ],
  (b) => {
    const institution = String(b.institution || '').trim();
    const degree = String(b.degree || '').trim();
    if (!institution || !degree) throw Object.assign(new Error('Institution and degree required.'), { status: 400 });
    return {
      institution,
      period: String(b.period || '').trim(),
      degree,
      sortOrder: Number(b.sortOrder) || 0,
    };
  }
);

registerCrudRoutes(
  '/api/admin/socials',
  'socials',
  [
    { key: 'platform', col: 'platform' },
    { key: 'url', col: 'url' },
    { key: 'icon', col: 'icon' },
    { key: 'sortOrder', col: 'sort_order' },
  ],
  (b) => {
    const platform = String(b.platform || '').trim();
    const url = String(b.url || '').trim();
    if (!platform || !url) throw Object.assign(new Error('Platform and URL required.'), { status: 400 });
    return {
      platform,
      url,
      icon: String(b.icon || 'Globe').trim(),
      sortOrder: Number(b.sortOrder) || 0,
    };
  }
);

// --- Protected Projects CRUD ---

function parseProjectBody(b) {
  const title = String(b.title || '').trim();
  const category = String(b.category || 'Full Stack').trim();
  if (!title) throw Object.assign(new Error('Project title required.'), { status: 400 });

  const toList = (val) =>
    Array.isArray(val)
      ? val.map((x) => String(x).trim()).filter(Boolean)
      : String(val || '')
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean);

  return {
    title,
    category,
    dateLabel: String(b.dateLabel || '').trim(),
    imageUrl: String(b.imageUrl || '').trim(),
    description: String(b.description || '').trim(),
    architecture: String(b.architecture || '').trim(),
    impact: String(b.impact || '').trim(),
    techStack: toList(b.techStack),
    highlights: Array.isArray(b.highlights)
      ? b.highlights.map((x) => String(x).trim()).filter(Boolean)
      : String(b.highlights || '')
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean),
    liveUrl: String(b.liveUrl || '').trim(),
    githubUrl: String(b.githubUrl || '').trim(),
    featured: Boolean(b.featured),
    sortOrder: Number(b.sortOrder) || 0,
  };
}

app.post(
  '/api/admin/projects',
  requireAdmin,
  asyncHandler((req, res) => {
    const p = parseProjectBody(req.body || {});
    const result = db
      .prepare(`
        INSERT INTO projects (
          title, category, date_label, image_url, description, architecture, impact,
          tech_stack, highlights, live_url, github_url, featured, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        p.title,
        p.category,
        p.dateLabel,
        p.imageUrl,
        p.description,
        p.architecture,
        p.impact,
        JSON.stringify(p.techStack),
        JSON.stringify(p.highlights),
        p.liveUrl,
        p.githubUrl,
        p.featured ? 1 : 0,
        p.sortOrder
      );
    res.status(201).json({ id: Number(result.lastInsertRowid), ...p });
  })
);

app.put(
  '/api/admin/projects/:id',
  requireAdmin,
  asyncHandler((req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT id FROM projects WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Project not found.' });

    const p = parseProjectBody(req.body || {});
    db.prepare(`
      UPDATE projects SET
        title = ?, category = ?, date_label = ?, image_url = ?, description = ?,
        architecture = ?, impact = ?, tech_stack = ?, highlights = ?, live_url = ?,
        github_url = ?, featured = ?, sort_order = ?
      WHERE id = ?
    `).run(
      p.title,
      p.category,
      p.dateLabel,
      p.imageUrl,
      p.description,
      p.architecture,
      p.impact,
      JSON.stringify(p.techStack),
      JSON.stringify(p.highlights),
      p.liveUrl,
      p.githubUrl,
      p.featured ? 1 : 0,
      p.sortOrder,
      id
    );
    res.json({ id, ...p });
  })
);

app.delete(
  '/api/admin/projects/:id',
  requireAdmin,
  asyncHandler((req, res) => {
    const id = Number(req.params.id);
    const result = db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    if (result.changes === 0) return res.status(404).json({ error: 'Project not found.' });
    res.json({ ok: true });
  })
);

// --- Protected Contact Inbox ---

app.get('/api/admin/messages', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(
      'SELECT id, fullname, email, message, is_read AS isRead, created_at AS createdAt FROM messages ORDER BY id DESC'
    )
    .all();
  res.json(rows.map((r) => ({ ...r, isRead: Boolean(r.isRead) })));
});

app.patch('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const isRead = req.body?.isRead ? 1 : 0;
  const result = db
    .prepare('UPDATE messages SET is_read = ? WHERE id = ?')
    .run(isRead, id);
  if (result.changes === 0) return res.status(404).json({ error: 'Message not found.' });
  res.json({ ok: true, isRead: Boolean(isRead) });
});

app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM messages WHERE id = ?').run(id);
  if (result.changes === 0) return res.status(404).json({ error: 'Message not found.' });
  res.json({ ok: true });
});

app.post('/api/admin/reset-seed', requireAdmin, (_req, res) => {
  seedDatabase({ forceReset: true });
  res.json(getFullPortfolio());
});

// --- Production static serving ---

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      return next();
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Portfolio API server running on http://localhost:${PORT}`);
});
