import React, { useEffect } from 'react';
import { Calendar, CheckCircle2, ExternalLink, Github, X } from 'lucide-react';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto surface-panel rounded-3xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {project.imageUrl && (
          <div className="relative h-56 sm:h-72 overflow-hidden rounded-t-3xl bg-zinc-950">
            <img
              src={project.imageUrl}
              alt={project.title}
              className="w-full h-full object-cover"
            />
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-2 rounded-full bg-black/70 text-zinc-200 hover:text-white border border-white/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-zinc-200 border border-white/10">
                  {project.category}
                </span>
                {project.dateLabel && (
                  <span className="flex items-center gap-1 text-xs text-zinc-400 font-mono">
                    <Calendar className="w-3.5 h-3.5" />
                    {project.dateLabel}
                  </span>
                )}
              </div>
              <h3 id="project-modal-title" className="text-2xl sm:text-3xl font-display font-bold text-white">
                {project.title}
              </h3>
            </div>

            {!project.imageUrl && (
              <button
                onClick={onClose}
                aria-label="Close modal"
                className="p-2 rounded-full bg-white/10 text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <p className="text-zinc-300 leading-relaxed text-sm sm:text-base">
            {project.description}
          </p>

          {(project.architecture || project.impact) && (
            <div className="grid sm:grid-cols-2 gap-3">
              {project.architecture && (
                <div className="bg-white/5 rounded-2xl p-4 border border-white/10 space-y-1.5">
                  <h4 className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                    Architecture & Decisions
                  </h4>
                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    {project.architecture}
                  </p>
                </div>
              )}
              {project.impact && (
                <div className="bg-white/5 rounded-2xl p-4 border border-white/10 space-y-1.5">
                  <h4 className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                    Outcome & Impact
                  </h4>
                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    {project.impact}
                  </p>
                </div>
              )}
            </div>
          )}

          {project.highlights?.length > 0 && (
            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-3">
                Key Features & Highlights
              </h4>
              <ul className="grid sm:grid-cols-2 gap-2.5">
                {project.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-zinc-300 bg-white/5 rounded-2xl p-3 border border-white/10"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {project.techStack?.length > 0 && (
            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-3">
                Tech Stack
              </h4>
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((tech, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full text-xs font-mono bg-white/5 text-zinc-200 border border-white/10"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-3 border-t border-white/10">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                Live Demo
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 text-white font-medium text-sm border border-white/10 hover:bg-white/15 transition-colors"
              >
                <Github className="w-4 h-4" />
                View Source
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
