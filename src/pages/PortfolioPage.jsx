import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import ProjectModal from '../components/portfolio/ProjectModal';
import ResumePrintableModal from '../components/portfolio/ResumePrintableModal';
import { DynamicIcon } from '../lib/icons';
import { api } from '../lib/api';

const NAV_TABS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

/** Render multi-line experience text and highlight any [TODO: ...] markers clearly. */
function FormattedDescription({ text }) {
  if (!text) return null;
  const lines = String(text).split('\n').filter(Boolean);
  return (
    <div className="space-y-1.5 mt-2 text-sm text-zinc-400 leading-relaxed">
      {lines.map((line, idx) => {
        const isTodo = line.includes('[TODO:');
        return (
          <p
            key={idx}
            className={
              isTodo
                ? 'text-xs font-mono text-amber-200/90 bg-amber-500/10 border border-amber-400/25 rounded-lg px-2.5 py-1.5'
                : ''
            }
          >
            {line}
          </p>
        );
      })}
    </div>
  );
}

export default function PortfolioPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState('about');
  const [skillCategory, setSkillCategory] = useState('All');
  const [projectCategory, setProjectCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [contactForm, setContactForm] = useState({
    fullname: '',
    email: '',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [contactNotice, setContactNotice] = useState({ type: '', text: '' });

  useEffect(() => {
    let active = true;
    api
      .getPortfolio()
      .then((res) => {
        if (active) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Failed to load portfolio data.');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const skillCategories = useMemo(() => {
    if (!data?.skills) return ['All'];
    return ['All', ...new Set(data.skills.map((s) => s.category))];
  }, [data]);

  const groupedSkills = useMemo(() => {
    if (!data?.skills) return [];
    const list =
      skillCategory === 'All'
        ? data.skills
        : data.skills.filter((s) => s.category === skillCategory);

    const groups = new Map();
    for (const sk of list) {
      if (!groups.has(sk.category)) groups.set(sk.category, []);
      groups.get(sk.category).push(sk);
    }
    return Array.from(groups.entries());
  }, [data, skillCategory]);

  const projectCategories = useMemo(() => {
    if (!data?.projects) return ['All'];
    return ['All', ...new Set(data.projects.map((p) => p.category))];
  }, [data]);

  const filteredProjects = useMemo(() => {
    if (!data?.projects) return [];
    if (projectCategory === 'All') return data.projects;
    return data.projects.filter((p) => p.category === projectCategory);
  }, [data, projectCategory]);

  const handleCopyEmail = async () => {
    if (!data?.profile?.email) return;
    try {
      await navigator.clipboard.writeText(data.profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setContactNotice({ type: '', text: '' });
    try {
      const res = await api.sendContactMessage(contactForm);
      setContactNotice({ type: 'success', text: res.message });
      setContactForm({ fullname: '', email: '', message: '' });
    } catch (err) {
      setContactNotice({ type: 'error', text: err.message });
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center gap-3 text-zinc-400">
        <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin" />
        <p className="font-mono text-xs tracking-widest uppercase">
          Loading Portfolio...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-6">
        <div className="surface-panel rounded-3xl p-8 max-w-md text-center space-y-2">
          <p className="text-rose-400 font-semibold">Unable to load portfolio</p>
          <p className="text-sm text-zinc-400">{error}</p>
        </div>
      </div>
    );
  }

  const { profile, services, skills, projects, experience, education, socials } = data;
  const linkedinSocial = socials.find((s) =>
    s.platform?.toLowerCase().includes('linkedin')
  );
  const hasResumeAsset = Boolean(profile.resumeUrl && profile.resumeUrl.trim());

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* LEFT SIDEBAR: Profile & Direct Recruiter Access */}
        <aside
          aria-label="Profile and contact details"
          className="md:col-span-5 lg:col-span-4 md:sticky md:top-8 surface-panel rounded-3xl p-6 space-y-5"
        >
          <div className="flex md:flex-col items-center md:text-center gap-4">
            {profile.avatarUrl && (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="w-20 h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 rounded-3xl object-cover border border-white/15 shrink-0"
              />
            )}
            <div className="space-y-1.5">
              <h1 className="text-2xl font-display font-bold text-white">
                {profile.name}
              </h1>
              <p className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-zinc-200 border border-white/10">
                {profile.role}
              </p>
              <div className="flex items-center md:justify-center gap-1.5 text-[11px] font-mono text-emerald-300 pt-0.5">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-emerald-400"
                />
                <span>Open to {profile.role} jobs &amp; internships</span>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <a
                href={`mailto:${profile.email}`}
                aria-label={`Send email to ${profile.email}`}
                className="flex items-center gap-3 text-sm text-zinc-300 hover:text-white transition-colors min-w-0 rounded-xl"
              >
                <span className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-300 shrink-0">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-mono uppercase text-zinc-500">
                    Email
                  </span>
                  <span className="block truncate">{profile.email}</span>
                </span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/10 shrink-0 cursor-pointer"
              >
                {copiedEmail ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            {linkedinSocial && (
              <a
                href={linkedinSocial.url}
                target="_blank"
                rel="noreferrer"
                aria-label="Open LinkedIn profile (opens in new tab)"
                className="flex items-center gap-3 text-sm text-zinc-300 hover:text-white transition-colors rounded-xl"
              >
                <span className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-300 shrink-0">
                  <Linkedin className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-mono uppercase text-zinc-500">
                    LinkedIn
                  </span>
                  <span className="block truncate">linkedin.com/in/shiva-rai</span>
                </span>
              </a>
            )}

            <a
              href={`tel:${profile.phone}`}
              aria-label={`Call ${profile.phone}`}
              className="flex items-center gap-3 text-sm text-zinc-300 hover:text-white transition-colors rounded-xl"
            >
              <span className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-300 shrink-0">
                <Phone className="w-4 h-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[10px] font-mono uppercase text-zinc-500">
                  Phone
                </span>
                <span>{profile.phone}</span>
              </span>
            </a>

            <div className="flex items-center gap-3 text-sm text-zinc-300">
              <span className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-300 shrink-0">
                <MapPin className="w-4 h-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[10px] font-mono uppercase text-zinc-500">
                  Location
                </span>
                <span>{profile.location}</span>
              </span>
            </div>
          </div>

          <div className="border-t border-white/10 pt-4 flex flex-wrap justify-center md:justify-start gap-2">
            {socials.map((soc) => (
              <a
                key={soc.id}
                href={soc.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`${soc.platform} profile (opens in new tab)`}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white border border-white/10 transition-colors"
              >
                <DynamicIcon name={soc.icon} className="w-3.5 h-3.5" />
                <span>{soc.platform}</span>
              </a>
            ))}
          </div>

          {/* Single Prominent Resume Action */}
          <div className="pt-1 space-y-2">
            {hasResumeAsset ? (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                download
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download Resume (PDF)
              </a>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  Preview Resume
                </button>
                <p className="text-[11px] font-mono text-amber-200/80 text-center">
                  [TODO: Upload a resume PDF to enable direct PDF download]
                </p>
              </>
            )}
          </div>
        </aside>

        {/* RIGHT MAIN CONTENT CARD */}
        <main className="md:col-span-7 lg:col-span-8 surface-panel rounded-3xl overflow-hidden">
          <div className="px-6 sm:px-8 pt-6 pb-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
              {activeTab === 'about'
                ? 'About Me'
                : activeTab === 'experience'
                  ? 'Experience'
                  : activeTab === 'projects'
                    ? 'Projects'
                    : 'Contact'}
            </h2>

            <div
              role="tablist"
              aria-label="Portfolio sections"
              className="flex flex-wrap gap-1.5 bg-black/35 p-1.5 rounded-2xl border border-white/10 shrink-0"
            >
              {NAV_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={active}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-zinc-950 font-semibold'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="tabpanel"
            id={`panel-${activeTab}`}
            aria-labelledby={`tab-${activeTab}`}
            className="p-6 sm:p-8"
          >
            {/* ABOUT TAB */}
            {activeTab === 'about' && (
              <div className="space-y-10">
                <section aria-label="Candidate snapshot" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="surface-card rounded-2xl p-4">
                    <p className="text-[11px] font-mono uppercase text-zinc-500">
                      Target Role
                    </p>
                    <p className="font-display font-semibold text-sm text-white mt-1">
                      {profile.role}
                    </p>
                  </div>
                  <div className="surface-card rounded-2xl p-4">
                    <p className="text-[11px] font-mono uppercase text-zinc-500">
                      Education
                    </p>
                    <p className="font-display font-semibold text-sm text-white mt-1">
                      B.Tech Graduate (2026)
                    </p>
                  </div>
                  <div className="surface-card rounded-2xl p-4">
                    <p className="text-[11px] font-mono uppercase text-zinc-500">
                      Experience
                    </p>
                    <p className="font-display font-semibold text-sm text-white mt-1">
                      {experience.length} Roles
                    </p>
                  </div>
                  <div className="surface-card rounded-2xl p-4">
                    <p className="text-[11px] font-mono uppercase text-zinc-500">
                      Location
                    </p>
                    <p className="font-display font-semibold text-sm text-white mt-1">
                      Bhopal, India
                    </p>
                  </div>
                </section>

                <section aria-label="Introduction" className="space-y-3 text-zinc-300 text-sm sm:text-base leading-relaxed">
                  {profile.tagline && (
                    <p className="text-white font-medium">{profile.tagline}</p>
                  )}
                  {profile.aboutParagraphs?.map((para, idx) => (
                    <p key={idx} className="text-zinc-400">
                      {para}
                    </p>
                  ))}
                </section>

                {/* What I Do */}
                <section className="space-y-4">
                  <h3 className="text-lg font-display font-bold text-white">
                    What I Do
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {services.map((srv) => (
                      <div
                        key={srv.id}
                        className="surface-card rounded-2xl p-5 flex items-start gap-4"
                      >
                        <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white shrink-0">
                          <DynamicIcon name={srv.icon} className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-display font-semibold text-white text-base">
                            {srv.title}
                          </h4>
                          <p className="text-xs sm:text-sm text-zinc-400 mt-1 leading-relaxed">
                            {srv.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Grouped Technical Skills (no percentages) */}
                <section className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-display font-bold text-white">
                        Technical Skills
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Grouped by domain based on existing experience and projects.
                      </p>
                    </div>
                    <div
                      role="group"
                      aria-label="Filter skills by category"
                      className="flex flex-wrap gap-1.5"
                    >
                      {skillCategories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          aria-pressed={skillCategory === cat}
                          onClick={() => setSkillCategory(cat)}
                          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                            skillCategory === cat
                              ? 'bg-white text-zinc-950 font-semibold'
                              : 'bg-white/5 text-zinc-400 hover:text-white border border-white/10'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {groupedSkills.map(([category, items]) => (
                      <div
                        key={category}
                        className="surface-card rounded-2xl p-4 space-y-3"
                      >
                        <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                          {category}
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {items.map((sk) => (
                            <span
                              key={sk.id}
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs sm:text-sm text-white"
                            >
                              <span
                                aria-hidden="true"
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: sk.color || '#38bdf8' }}
                              />
                              <span>{sk.name}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* EXPERIENCE & EDUCATION TAB */}
            {activeTab === 'experience' && (
              <div className="space-y-6">
                <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white shrink-0">
                      <Briefcase className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="text-xl font-display font-bold text-white">
                      Work Experience
                    </h3>
                  </div>

                  <div className="space-y-6 border-l border-white/15 ml-[17.5px] pl-6">
                    {experience.map((exp) => (
                      <div key={exp.id} className="relative">
                        <span
                          aria-hidden="true"
                          className="absolute -left-[24.5px] -translate-x-1/2 top-1.5 w-2.5 h-2.5 rounded-full bg-white ring-4 ring-[#16161a]"
                        />
                        <span className="text-xs font-mono text-zinc-400">
                          {exp.period}
                        </span>
                        <h4 className="font-display font-semibold text-white text-base mt-0.5">
                          {exp.role}{' '}
                          <span className="text-zinc-400 font-normal">
                            @ {exp.company}
                          </span>
                        </h4>
                        <FormattedDescription text={exp.description} />
                      </div>
                    ))}
                  </div>
                </section>

                <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white shrink-0">
                      <GraduationCap className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="text-xl font-display font-bold text-white">
                      Education
                    </h3>
                  </div>

                  <div className="space-y-6 border-l border-white/15 ml-[17.5px] pl-6">
                    {education.map((edu) => (
                      <div key={edu.id} className="relative">
                        <span
                          aria-hidden="true"
                          className="absolute -left-[24.5px] -translate-x-1/2 top-1.5 w-2.5 h-2.5 rounded-full bg-zinc-400 ring-4 ring-[#16161a]"
                        />
                        <span className="text-xs font-mono text-zinc-400">
                          {edu.period}
                        </span>
                        <h4 className="font-display font-semibold text-white text-base mt-0.5">
                          {edu.institution}
                        </h4>
                        <p className="text-sm text-zinc-400 mt-1">{edu.degree}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-3">
                  <h3 className="text-lg font-display font-bold text-white">
                    Technical Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((sk) => (
                      <span
                        key={sk.id}
                        className="px-3 py-1.5 rounded-full text-xs font-mono bg-white/5 text-zinc-200 border border-white/10"
                      >
                        {sk.name}
                      </span>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* PROJECTS TAB (content untouched) */}
            {activeTab === 'projects' && (
              <div className="space-y-6">
                <div
                  role="group"
                  aria-label="Filter projects by category"
                  className="flex flex-wrap gap-2"
                >
                  {projectCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={projectCategory === cat}
                      onClick={() => setProjectCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        projectCategory === cat
                          ? 'bg-white text-zinc-950 font-semibold'
                          : 'bg-white/5 text-zinc-400 hover:text-white border border-white/10'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  {filteredProjects.map((project) => (
                    <article
                      key={project.id}
                      className="surface-card rounded-2xl overflow-hidden group flex flex-col justify-between"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        aria-label={`Inspect details for ${project.title}`}
                        className="text-left w-full cursor-pointer"
                      >
                        <div className="relative h-44 overflow-hidden bg-zinc-950">
                          {project.imageUrl ? (
                            <img
                              src={project.imageUrl}
                              alt={project.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Code2 className="w-8 h-8 text-zinc-600" aria-hidden="true" />
                            </div>
                          )}
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-medium bg-black/75 text-zinc-200 border border-white/10">
                            {project.category}
                          </span>
                        </div>

                        <div className="p-5 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display font-bold text-base text-white group-hover:text-zinc-200">
                              {project.title}
                            </h3>
                            {project.dateLabel && (
                              <span className="text-[11px] font-mono text-zinc-500 shrink-0">
                                {project.dateLabel}
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-zinc-400 line-clamp-2 leading-relaxed">
                            {project.description}
                          </p>
                          {project.architecture && (
                            <p className="text-[11px] text-zinc-300 bg-white/5 rounded-xl px-3 py-2 border border-white/5 line-clamp-2">
                              <span className="font-mono text-zinc-400">Arch: </span>
                              {project.architecture}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {project.techStack?.slice(0, 4).map((tech, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-white/5 text-zinc-300 border border-white/10"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      </button>

                      <div className="px-5 pb-4 pt-2 flex items-center justify-between border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="text-xs font-semibold text-white hover:underline cursor-pointer"
                        >
                          Architecture &amp; Details →
                        </button>
                        <div className="flex items-center gap-2">
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`GitHub repository for ${project.title} (opens in new tab)`}
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
                            >
                              <Github className="w-4 h-4" aria-hidden="true" />
                            </a>
                          )}
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Live demo for ${project.title} (opens in new tab)`}
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
                            >
                              <ExternalLink className="w-4 h-4" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* CONTACT TAB */}
            {activeTab === 'contact' && (
              <div className="space-y-8">
                <section aria-label="Direct contact channels" className="grid sm:grid-cols-2 gap-4">
                  <div className="surface-card rounded-2xl p-4 flex items-center justify-between gap-3">
                    <a
                      href={`mailto:${profile.email}`}
                      className="flex items-center gap-3 min-w-0"
                    >
                      <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white shrink-0">
                        <Mail className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-mono uppercase text-zinc-400">
                          Email
                        </span>
                        <span className="block text-sm font-medium text-white truncate">
                          {profile.email}
                        </span>
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 border border-white/10 shrink-0 cursor-pointer"
                    >
                      {copiedEmail ? 'Copied' : 'Copy'}
                    </button>
                  </div>

                  {linkedinSocial && (
                    <a
                      href={linkedinSocial.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Connect on LinkedIn (opens in new tab)"
                      className="surface-card rounded-2xl p-4 flex items-center gap-3 hover:border-white/25"
                    >
                      <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white shrink-0">
                        <Linkedin className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-mono uppercase text-zinc-400">
                          LinkedIn
                        </span>
                        <span className="block text-sm font-medium text-white truncate">
                          Connect with Shiva Rai →
                        </span>
                      </span>
                    </a>
                  )}
                </section>

                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <h3 className="text-lg font-display font-bold text-white">
                    Send a Message
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-fullname"
                        className="block text-xs font-mono text-zinc-400 mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="contact-fullname"
                        type="text"
                        required
                        value={contactForm.fullname}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, fullname: e.target.value })
                        }
                        placeholder="Your name"
                        className="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-sm text-white placeholder-zinc-500"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-mono text-zinc-400 mb-1.5"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, email: e.target.value })
                        }
                        placeholder="you@company.com"
                        className="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-sm text-white placeholder-zinc-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-mono text-zinc-400 mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, message: e.target.value })
                      }
                      placeholder="Your Message"
                      className="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-sm text-white placeholder-zinc-500 resize-none"
                    />
                  </div>

                  {contactNotice.text && (
                    <div
                      role="status"
                      className={`p-3 rounded-2xl text-sm flex items-center gap-2 ${
                        contactNotice.type === 'success'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                          : 'bg-rose-500/15 text-rose-300 border border-rose-400/30'
                      }`}
                    >
                      {contactNotice.type === 'success' && (
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{contactNotice.text}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    {sending ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </main>
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
      <ResumePrintableModal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
        data={data}
      />
    </div>
  );
}
