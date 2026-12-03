import React, { useState } from 'react';
import { Edit3, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { api } from '../../lib/api';

const EMPTY_PROJECT = {
  title: '',
  category: 'Backend Development',
  dateLabel: '',
  imageUrl: '',
  description: '',
  architecture: '',
  impact: '',
  techStackText: '',
  highlightsText: '',
  liveUrl: '',
  githubUrl: '',
  featured: false,
  sortOrder: 0,
};

export default function ProjectsTab({ projects, onReload, notify }) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const startEdit = (pr) => {
    setEditingId(pr.id);
    setForm({
      title: pr.title,
      category: pr.category,
      dateLabel: pr.dateLabel || '',
      imageUrl: pr.imageUrl || '',
      description: pr.description || '',
      architecture: pr.architecture || '',
      impact: pr.impact || '',
      techStackText: (pr.techStack || []).join(', '),
      highlightsText: (pr.highlights || []).join('\n'),
      liveUrl: pr.liveUrl || '',
      githubUrl: pr.githubUrl || '',
      featured: Boolean(pr.featured),
      sortOrder: pr.sortOrder || 0,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_PROJECT);
  };

  const handleUploadImage = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadFile(file);
      setForm((prev) => ({ ...prev, imageUrl: res.url }));
      notify('success', `Uploaded ${res.filename}`);
    } catch (err) {
      notify('error', err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title,
      category: form.category,
      dateLabel: form.dateLabel,
      imageUrl: form.imageUrl,
      description: form.description,
      architecture: form.architecture,
      impact: form.impact,
      techStack: form.techStackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      highlights: form.highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      liveUrl: form.liveUrl,
      githubUrl: form.githubUrl,
      featured: form.featured,
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      if (editingId) {
        await api.updateItem('projects', editingId, payload);
        notify('success', 'Project updated.');
      } else {
        await api.createItem('projects', payload);
        notify('success', 'Project created.');
      }
      resetForm();
      await onReload();
    } catch (err) {
      notify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteItem('projects', id);
      if (editingId === id) resetForm();
      notify('success', 'Project deleted.');
      await onReload();
    } catch (err) {
      notify('error', err.message);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6">
        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-white">
              {editingId ? 'Edit Project' : 'Add New Project'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">
                Category
              </label>
              <input
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Backend Development"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Date</label>
              <input
                value={form.dateLabel}
                onChange={(e) => setForm({ ...form, dateLabel: e.target.value })}
                placeholder="December 2024"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">
                Sort Order
              </label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">
                Cover Image URL
              </label>
              <input
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white"
              />
            </div>
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 cursor-pointer">
              <Upload className="w-4 h-4 text-cyan-300" />
              {uploading ? 'Uploading...' : 'Upload Image'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUploadImage(e.target.files?.[0])}
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">
                Architecture &amp; Decisions
              </label>
              <textarea
                rows={2}
                value={form.architecture}
                onChange={(e) => setForm({ ...form, architecture: e.target.value })}
                placeholder="Key design pattern, DB indexing, caching..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">
                Outcome &amp; Impact
              </label>
              <textarea
                rows={2}
                value={form.impact}
                onChange={(e) => setForm({ ...form, impact: e.target.value })}
                placeholder="Latency improvement, reliability, developer UX..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">
              Tech Stack (comma separated)
            </label>
            <input
              value={form.techStackText}
              onChange={(e) => setForm({ ...form, techStackText: e.target.value })}
              placeholder="Node.js, Express, MongoDB, Redis"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">
              Key Highlights (one per line)
            </label>
            <textarea
              rows={3}
              value={form.highlightsText}
              onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">
                Live URL
              </label>
              <input
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">
                GitHub URL
              </label>
              <input
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 font-semibold text-sm cursor-pointer"
          >
            {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {saving ? 'Saving...' : editingId ? 'Save Project' : 'Add Project'}
          </button>
        </form>
      </div>

      <div className="lg:col-span-6 space-y-3">
        {projects.map((pr) => (
          <div
            key={pr.id}
            className="glass-card rounded-2xl p-4 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              {pr.imageUrl && (
                <img
                  src={pr.imageUrl}
                  alt={pr.title}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-700"
                />
              )}
              <div className="min-w-0">
                <p className="font-display font-semibold text-white truncate">
                  {pr.title}
                </p>
                <p className="text-xs text-cyan-300">{pr.category}</p>
                <p className="text-[11px] text-slate-400 truncate">
                  {pr.techStack?.join(' • ')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => startEdit(pr)}
                className="p-2 rounded-lg text-cyan-300 hover:bg-cyan-500/15 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(pr.id)}
                className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/15 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
