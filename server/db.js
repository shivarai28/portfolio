import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './auth.js';
import { INITIAL_SEED } from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'portfolio.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS admin_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS ai_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    provider TEXT NOT NULL DEFAULT 'auto',
    model TEXT NOT NULL DEFAULT 'gemini-2.0-flash',
    api_key TEXT NOT NULL DEFAULT '',
    interviewer_notes TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    tagline TEXT NOT NULL,
    about_paragraphs TEXT NOT NULL,
    avatar_url TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    birthday TEXT NOT NULL,
    location TEXT NOT NULL,
    resume_url TEXT NOT NULL DEFAULT '',
    map_embed_url TEXT NOT NULL DEFAULT '',
    scene_config TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT NOT NULL DEFAULT 'Code2',
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    level INTEGER NOT NULL DEFAULT 80,
    color TEXT NOT NULL DEFAULT '#38bdf8',
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    date_label TEXT NOT NULL,
    image_url TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL,
    architecture TEXT NOT NULL DEFAULT '',
    impact TEXT NOT NULL DEFAULT '',
    tech_stack TEXT NOT NULL DEFAULT '[]',
    highlights TEXT NOT NULL DEFAULT '[]',
    live_url TEXT NOT NULL DEFAULT '',
    github_url TEXT NOT NULL DEFAULT '',
    featured INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS experience (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role TEXT NOT NULL,
    company TEXT NOT NULL,
    period TEXT NOT NULL,
    description TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS education (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    institution TEXT NOT NULL,
    period TEXT NOT NULL,
    degree TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS socials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    platform TEXT NOT NULL,
    url TEXT NOT NULL,
    icon TEXT NOT NULL DEFAULT 'Globe',
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fullname TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

/** Safely add new columns when upgrading an existing SQLite file. */
function ensureProjectColumns() {
  const cols = db.prepare('PRAGMA table_info(projects)').all().map((c) => c.name);
  if (!cols.includes('architecture')) {
    db.exec("ALTER TABLE projects ADD COLUMN architecture TEXT NOT NULL DEFAULT ''");
  }
  if (!cols.includes('impact')) {
    db.exec("ALTER TABLE projects ADD COLUMN impact TEXT NOT NULL DEFAULT ''");
  }
}

ensureProjectColumns();

function parseJsonSafe(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

/** Seed admin credentials and default portfolio data if tables are empty. */
export function seedDatabase({ forceReset = false } = {}) {
  const adminRow = db.prepare('SELECT id FROM admin_settings WHERE id = 1').get();
  if (!adminRow) {
    const defaultPassword = process.env.ADMIN_PASSWORD || 'shiva-admin';
    const { hash, salt } = hashPassword(defaultPassword);
    db.prepare(
      'INSERT INTO admin_settings (id, password_hash, password_salt) VALUES (1, ?, ?)'
    ).run(hash, salt);
  }

  const aiRow = db.prepare('SELECT id FROM ai_settings WHERE id = 1').get();
  if (!aiRow || forceReset) {
    db.exec('DELETE FROM ai_settings');
    const ai = INITIAL_SEED.aiSettings;
    db.prepare(
      'INSERT INTO ai_settings (id, provider, model, api_key, interviewer_notes) VALUES (1, ?, ?, ?, ?)'
    ).run(ai.provider, ai.model, ai.apiKey, ai.interviewerNotes);
  }

  const profileRow = db.prepare('SELECT id FROM profile WHERE id = 1').get();
  if (profileRow && !forceReset) {
    return;
  }

  if (forceReset) {
    db.exec(`
      DELETE FROM profile;
      DELETE FROM services;
      DELETE FROM skills;
      DELETE FROM projects;
      DELETE FROM experience;
      DELETE FROM education;
      DELETE FROM socials;
    `);
  }

  const p = INITIAL_SEED.profile;
  db.prepare(`
    INSERT INTO profile (
      id, name, role, tagline, about_paragraphs, avatar_url,
      email, phone, birthday, location, resume_url, map_embed_url, scene_config
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    p.name,
    p.role,
    p.tagline,
    JSON.stringify(p.aboutParagraphs),
    p.avatarUrl,
    p.email,
    p.phone,
    p.birthday,
    p.location,
    p.resumeUrl,
    p.mapEmbedUrl,
    JSON.stringify(p.sceneConfig)
  );

  const insertService = db.prepare(
    'INSERT INTO services (title, description, icon, sort_order) VALUES (?, ?, ?, ?)'
  );
  for (const s of INITIAL_SEED.services) {
    insertService.run(s.title, s.description, s.icon, s.sortOrder);
  }

  const insertSkill = db.prepare(
    'INSERT INTO skills (name, category, level, color, sort_order) VALUES (?, ?, ?, ?, ?)'
  );
  for (const sk of INITIAL_SEED.skills) {
    insertSkill.run(sk.name, sk.category, sk.level, sk.color, sk.sortOrder);
  }

  const insertProject = db.prepare(`
    INSERT INTO projects (
      title, category, date_label, image_url, description, architecture, impact,
      tech_stack, highlights, live_url, github_url, featured, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const pr of INITIAL_SEED.projects) {
    insertProject.run(
      pr.title,
      pr.category,
      pr.dateLabel,
      pr.imageUrl,
      pr.description,
      pr.architecture || '',
      pr.impact || '',
      JSON.stringify(pr.techStack),
      JSON.stringify(pr.highlights),
      pr.liveUrl,
      pr.githubUrl,
      pr.featured ? 1 : 0,
      pr.sortOrder
    );
  }

  const insertExp = db.prepare(
    'INSERT INTO experience (role, company, period, description, sort_order) VALUES (?, ?, ?, ?, ?)'
  );
  for (const ex of INITIAL_SEED.experience) {
    insertExp.run(ex.role, ex.company, ex.period, ex.description, ex.sortOrder);
  }

  const insertEdu = db.prepare(
    'INSERT INTO education (institution, period, degree, sort_order) VALUES (?, ?, ?, ?)'
  );
  for (const ed of INITIAL_SEED.education) {
    insertEdu.run(ed.institution, ed.period, ed.degree, ed.sortOrder);
  }

  const insertSocial = db.prepare(
    'INSERT INTO socials (platform, url, icon, sort_order) VALUES (?, ?, ?, ?)'
  );
  for (const so of INITIAL_SEED.socials) {
    insertSocial.run(so.platform, so.url, so.icon, so.sortOrder);
  }
}

seedDatabase();

/** Read the full portfolio state formatted for the frontend. */
export function getFullPortfolio() {
  const row = db.prepare('SELECT * FROM profile WHERE id = 1').get();
  const profile = row
    ? {
        name: row.name,
        role: row.role,
        tagline: row.tagline,
        aboutParagraphs: parseJsonSafe(row.about_paragraphs, []),
        avatarUrl: row.avatar_url,
        email: row.email,
        phone: row.phone,
        birthday: row.birthday,
        location: row.location,
        resumeUrl: row.resume_url,
        mapEmbedUrl: row.map_embed_url,
        sceneConfig: parseJsonSafe(row.scene_config, INITIAL_SEED.profile.sceneConfig),
      }
    : INITIAL_SEED.profile;

  const services = db
    .prepare(
      'SELECT id, title, description, icon, sort_order AS sortOrder FROM services ORDER BY sort_order ASC, id ASC'
    )
    .all();

  const skills = db
    .prepare(
      'SELECT id, name, category, level, color, sort_order AS sortOrder FROM skills ORDER BY sort_order ASC, id ASC'
    )
    .all();

  const projectRows = db
    .prepare('SELECT * FROM projects ORDER BY sort_order ASC, id ASC')
    .all();
  const projects = projectRows.map((pr) => ({
    id: pr.id,
    title: pr.title,
    category: pr.category,
    dateLabel: pr.date_label,
    imageUrl: pr.image_url,
    description: pr.description,
    architecture: pr.architecture || '',
    impact: pr.impact || '',
    techStack: parseJsonSafe(pr.tech_stack, []),
    highlights: parseJsonSafe(pr.highlights, []),
    liveUrl: pr.live_url,
    githubUrl: pr.github_url,
    featured: Boolean(pr.featured),
    sortOrder: pr.sort_order,
  }));

  const experience = db
    .prepare(
      'SELECT id, role, company, period, description, sort_order AS sortOrder FROM experience ORDER BY sort_order ASC, id ASC'
    )
    .all();

  const education = db
    .prepare(
      'SELECT id, institution, period, degree, sort_order AS sortOrder FROM education ORDER BY sort_order ASC, id ASC'
    )
    .all();

  const socials = db
    .prepare(
      'SELECT id, platform, url, icon, sort_order AS sortOrder FROM socials ORDER BY sort_order ASC, id ASC'
    )
    .all();

  return {
    profile,
    services,
    skills,
    projects,
    experience,
    education,
    socials,
  };
}
