import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Code2,
  Cpu,
  FolderGit2,
  GraduationCap,
  Inbox,
  Lock,
  LogOut,
  Share2,
  ShieldCheck,
  User,
  Wrench,
} from 'lucide-react';
import { api, getAuthToken, setAuthToken } from '../lib/api';
import { SERVICE_ICON_OPTIONS, SOCIAL_ICON_OPTIONS } from '../lib/icons';
import ProfileAndSceneTab from '../components/admin/ProfileAndSceneTab';
import CollectionManager from '../components/admin/CollectionManager';
import ProjectsTab from '../components/admin/ProjectsTab';
import MessagesTab from '../components/admin/MessagesTab';
import SecurityTab from '../components/admin/SecurityTab';

const TABS = [
  { id: 'profile', label: 'Profile & Contact', icon: User },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'skills', label: 'Skills', icon: Cpu },
  { id: 'services', label: 'Services', icon: Wrench },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'socials', label: 'Socials', icon: Share2 },
  { id: 'messages', label: 'Inbox', icon: Inbox },
  { id: 'security', label: 'Security', icon: ShieldCheck },
];

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState('profile');
  const [portfolio, setPortfolio] = useState(null);
  const [messages, setMessages] = useState([]);
  const [toast, setToast] = useState(null);

  const notify = useCallback((type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAll = useCallback(async () => {
    const [p, msgs] = await Promise.all([api.getPortfolio(), api.getMessages()]);
    setPortfolio(p);
    setMessages(msgs);
  }, []);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setChecking(false);
      return;
    }
    api
      .verifyAuth()
      .then(() => {
        setAuthed(true);
        return loadAll();
      })
      .catch(() => {
        setAuthToken('');
        setAuthed(false);
      })
      .finally(() => setChecking(false));
  }, [loadAll]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await api.login(password);
      setAuthToken(res.token);
      setAuthed(true);
      setPassword('');
      await loadAll();
    } catch (err) {
      setLoginError(err.message);
    }
  };

  const handleLogout = () => {
    setAuthToken('');
    setAuthed(false);
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center text-zinc-400 font-mono text-xs">
        Verifying session...
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-4">
        <div className="w-full max-w-md glass-panel rounded-3xl p-8 space-y-6 border border-cyan-500/25 shadow-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400 to-indigo-500 flex items-center justify-center text-slate-950">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display font-bold text-xl text-white">
                  Portfolio CMS
                </h1>
                <p className="text-xs text-slate-400">Admin Backend Access</p>
              </div>
            </div>
            <Link
              to="/"
              className="text-xs text-cyan-300 hover:text-cyan-200 flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Site
            </Link>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">
                Admin Password
              </label>
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password (default: shiva-admin)"
                className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            {loginError && (
              <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-xl p-2.5">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 font-semibold text-sm hover:opacity-95 cursor-pointer"
            >
              Sign In to CMS
            </button>
          </form>

          <p className="text-[11px] text-slate-500 text-center">
            Default password is <code className="text-cyan-300">shiva-admin</code> (or{' '}
            <code>ADMIN_PASSWORD</code> env var). Change it inside the Security tab.
          </p>
        </div>
      </div>
    );
  }

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <header className="border-b border-white/10 bg-[#09090b]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Code2 className="w-6 h-6 text-cyan-400" />
            <div>
              <h1 className="font-display font-bold text-base text-white">
                {portfolio?.profile?.name || 'Portfolio'} — CMS Backend
              </h1>
              <p className="text-[11px] font-mono text-slate-400">
                Changes save to SQLite & update your portfolio live
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 text-xs font-semibold hover:bg-cyan-500/25"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              View Portfolio
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs font-medium cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-sm border ${
            toast.type === 'success'
              ? 'bg-emerald-950/90 text-emerald-200 border-emerald-400/40'
              : 'bg-rose-950/90 text-rose-200 border-rose-400/40'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid md:grid-cols-12 gap-6">
        <aside className="md:col-span-3">
          <nav className="glass-card rounded-2xl p-2 flex flex-wrap md:flex-col gap-1">
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/30'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.id === 'messages' && unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-400 text-slate-950">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="md:col-span-9 min-w-0">
          {portfolio && tab === 'profile' && (
            <ProfileAndSceneTab
              profile={portfolio.profile}
              onSaved={(updatedProfile) =>
                setPortfolio((prev) => ({ ...prev, profile: updatedProfile }))
              }
              notify={notify}
            />
          )}

          {portfolio && tab === 'projects' && (
            <ProjectsTab
              projects={portfolio.projects}
              onReload={loadAll}
              notify={notify}
            />
          )}

          {portfolio && tab === 'skills' && (
            <CollectionManager
              title="Skill"
              resource="skills"
              items={portfolio.skills}
              emptyItem={{
                name: '',
                category: 'Backend',
                color: '#38bdf8',
                sortOrder: 0,
              }}
              fields={[
                { key: 'name', label: 'Skill Name', required: true },
                { key: 'category', label: 'Category', required: true },
                { key: 'color', label: 'Accent Color', type: 'color' },
                { key: 'sortOrder', label: 'Sort Order', type: 'number' },
              ]}
              renderSubtitle={(s) => s.category}
              onReload={loadAll}
              notify={notify}
            />
          )}

          {portfolio && tab === 'services' && (
            <CollectionManager
              title="Service"
              resource="services"
              items={portfolio.services}
              emptyItem={{
                title: '',
                description: '',
                icon: 'Server',
                sortOrder: 0,
              }}
              fields={[
                { key: 'title', label: 'Service Title', required: true },
                {
                  key: 'description',
                  label: 'Description',
                  type: 'textarea',
                  required: true,
                },
                {
                  key: 'icon',
                  label: 'Icon',
                  type: 'select',
                  options: SERVICE_ICON_OPTIONS,
                },
                { key: 'sortOrder', label: 'Sort Order', type: 'number' },
              ]}
              renderSubtitle={(s) => s.description}
              onReload={loadAll}
              notify={notify}
            />
          )}

          {portfolio && tab === 'experience' && (
            <CollectionManager
              title="Experience"
              resource="experience"
              items={portfolio.experience}
              emptyItem={{
                role: '',
                company: '',
                period: '',
                description: '',
                sortOrder: 0,
              }}
              fields={[
                { key: 'role', label: 'Role / Title', required: true },
                { key: 'company', label: 'Company', required: true },
                { key: 'period', label: 'Period (e.g. Jan 2025 — April 2025)' },
                { key: 'description', label: 'Description', type: 'textarea' },
                { key: 'sortOrder', label: 'Sort Order', type: 'number' },
              ]}
              renderSubtitle={(e) => `${e.company} • ${e.period}`}
              onReload={loadAll}
              notify={notify}
            />
          )}

          {portfolio && tab === 'education' && (
            <CollectionManager
              title="Education"
              resource="education"
              items={portfolio.education}
              emptyItem={{
                institution: '',
                period: '',
                degree: '',
                sortOrder: 0,
              }}
              fields={[
                { key: 'institution', label: 'Institution', required: true },
                { key: 'degree', label: 'Degree / Program', required: true },
                { key: 'period', label: 'Period (e.g. 2022 — 2026)' },
                { key: 'sortOrder', label: 'Sort Order', type: 'number' },
              ]}
              renderSubtitle={(e) => `${e.degree} (${e.period})`}
              onReload={loadAll}
              notify={notify}
            />
          )}

          {portfolio && tab === 'socials' && (
            <CollectionManager
              title="Social Link"
              resource="socials"
              items={portfolio.socials}
              emptyItem={{
                platform: '',
                url: '',
                icon: 'Globe',
                sortOrder: 0,
              }}
              fields={[
                { key: 'platform', label: 'Platform Name', required: true },
                { key: 'url', label: 'URL', type: 'url', required: true },
                {
                  key: 'icon',
                  label: 'Icon',
                  type: 'select',
                  options: SOCIAL_ICON_OPTIONS,
                },
                { key: 'sortOrder', label: 'Sort Order', type: 'number' },
              ]}
              renderSubtitle={(s) => s.url}
              onReload={loadAll}
              notify={notify}
            />
          )}

          {tab === 'messages' && (
            <MessagesTab messages={messages} onReload={loadAll} notify={notify} />
          )}

          {tab === 'security' && (
            <SecurityTab onReload={loadAll} notify={notify} />
          )}
        </section>
      </div>
    </div>
  );
}
