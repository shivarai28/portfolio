import React, { useEffect } from 'react';
import { Mail, MapPin, Phone, Printer, X } from 'lucide-react';

export default function ResumePrintableModal({ open, onClose, data }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !data) return null;
  const { profile, skills, experience, education, projects } = data;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white text-slate-900 rounded-3xl p-8 shadow-2xl print:max-h-none print:shadow-none print:rounded-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-200 print:hidden">
          <h3 id="resume-modal-title" className="font-display font-bold text-lg text-slate-800">
            Resume Preview
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="pt-6 space-y-6">
          <header className="border-b border-slate-200 pb-4">
            <h1 className="text-3xl font-display font-bold text-slate-900">
              {profile.name}
            </h1>
            <p className="text-base font-medium text-cyan-700 mt-0.5">{profile.role}</p>
            <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-600">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" /> {profile.email}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" /> {profile.phone}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {profile.location}
              </span>
            </div>
          </header>

          <section>
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">
              Summary
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {profile.aboutParagraphs?.join(' ')}
            </p>
          </section>

          <section>
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">
              Experience
            </h2>
            <div className="space-y-3">
              {experience?.map((exp) => (
                <div key={exp.id}>
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-semibold text-sm text-slate-900">
                      {exp.role} — {exp.company}
                    </h3>
                    <span className="text-xs text-slate-500">{exp.period}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 whitespace-pre-line">{exp.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">
              Education
            </h2>
            <div className="space-y-2">
              {education?.map((edu) => (
                <div key={edu.id} className="flex justify-between items-baseline">
                  <div>
                    <h3 className="font-semibold text-sm text-slate-900">
                      {edu.institution}
                    </h3>
                    <p className="text-xs text-slate-600">{edu.degree}</p>
                  </div>
                  <span className="text-xs text-slate-500">{edu.period}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">
              Technical Skills
            </h2>
            <p className="text-xs text-slate-700 leading-relaxed">
              {skills?.map((s) => s.name).join(' • ')}
            </p>
          </section>

          <section>
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">
              Highlighted Projects
            </h2>
            <div className="space-y-2">
              {projects?.slice(0, 4).map((pr) => (
                <div key={pr.id}>
                  <h3 className="font-semibold text-sm text-slate-900">
                    {pr.title}{' '}
                    <span className="font-normal text-xs text-slate-500">
                      ({pr.techStack?.join(', ')})
                    </span>
                  </h3>
                  <p className="text-xs text-slate-600">{pr.description}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
