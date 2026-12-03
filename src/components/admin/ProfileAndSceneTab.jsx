import React, { useState } from 'react';
import { Plus, Save, Trash2, Upload } from 'lucide-react';
import { api } from '../../lib/api';

export default function ProfileAndSceneTab({ profile, onSaved, notify }) {
  const [form, setForm] = useState(() => ({
    ...profile,
    aboutParagraphs: profile.aboutParagraphs?.length ? profile.aboutParagraphs : [''],
    sceneConfig: {
      primaryColor: '#38bdf8',
      secondaryColor: '#818cf8',
      accentColor: '#34d399',
      particleCount: 900,
      rotationSpeed: 0.35,
      wireframeMode: false,
      ...(profile.sceneConfig || {}),
    },
  }));
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');

  const handleUpload = async (file, targetField) => {
    if (!file) return;
    setUploadingField(targetField);
    try {
      const res = await api.uploadFile(file);
      setForm((prev) => ({ ...prev, [targetField]: res.url }));
      notify('success', `Uploaded ${res.filename}`);
    } catch (err) {
      notify('error', err.message);
    } finally {
      setUploadingField('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateProfile(form);
      onSaved(updated);
      notify('success', 'Profile & contact details saved!');
    } catch (err) {
      notify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Identity */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-display font-bold text-white">
          Identity & Bio
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field
            label="Full Name"
            value={form.name}
            onChange={(v) => setForm({ ...form, name: v })}
            required
          />
          <Field
            label="Role / Title"
            value={form.role}
            onChange={(v) => setForm({ ...form, role: v })}
            required
          />
        </div>

        <Field
          label="Hero Tagline"
          value={form.tagline}
          onChange={(v) => setForm({ ...form, tagline: v })}
        />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono text-slate-400">
              About Me Paragraphs
            </label>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  aboutParagraphs: [...form.aboutParagraphs, ''],
                })
              }
              className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:text-cyan-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Paragraph
            </button>
          </div>
          {form.aboutParagraphs.map((para, idx) => (
            <div key={idx} className="flex gap-2 items-start">
              <textarea
                rows={2}
                value={para}
                onChange={(e) => {
                  const next = [...form.aboutParagraphs];
                  next[idx] = e.target.value;
                  setForm({ ...form, aboutParagraphs: next });
                }}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
              {form.aboutParagraphs.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      aboutParagraphs: form.aboutParagraphs.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2.5 rounded-xl text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-4 items-end">
          <Field
            label="Profile Photo URL"
            value={form.avatarUrl}
            onChange={(v) => setForm({ ...form, avatarUrl: v })}
          />
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 cursor-pointer">
            <Upload className="w-4 h-4 text-cyan-300" />
            {uploadingField === 'avatarUrl' ? 'Uploading...' : 'Upload Avatar Image'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files?.[0], 'avatarUrl')}
            />
          </label>
        </div>
      </div>

      {/* Contact & Resume */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-display font-bold text-white">
          Contact Details & Resume
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field
            label="Email"
            type="email"
            value={form.email}
            onChange={(v) => setForm({ ...form, email: v })}
          />
          <Field
            label="Phone"
            value={form.phone}
            onChange={(v) => setForm({ ...form, phone: v })}
          />
          <Field
            label="Location"
            value={form.location}
            onChange={(v) => setForm({ ...form, location: v })}
          />
          <Field
            label="Birthday"
            value={form.birthday}
            onChange={(v) => setForm({ ...form, birthday: v })}
          />
        </div>

        <Field
          label="Google Maps Embed URL"
          value={form.mapEmbedUrl}
          onChange={(v) => setForm({ ...form, mapEmbedUrl: v })}
        />

        <div className="grid sm:grid-cols-2 gap-4 items-end">
          <Field
            label="Resume PDF URL (optional — printable resume always works)"
            value={form.resumeUrl}
            onChange={(v) => setForm({ ...form, resumeUrl: v })}
          />
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 cursor-pointer">
            <Upload className="w-4 h-4 text-cyan-300" />
            {uploadingField === 'resumeUrl' ? 'Uploading...' : 'Upload Resume PDF'}
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files?.[0], 'resumeUrl')}
            />
          </label>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 font-semibold text-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
      >
        <Save className="w-4 h-4" />
        {saving ? 'Saving...' : 'Save Profile & Contact'}
      </button>
    </form>
  );
}

function Field({ label, value, onChange, type = 'text', required = false }) {
  return (
    <div>
      <label className="block text-xs font-mono text-slate-400 mb-1.5">{label}</label>
      <input
        type={type}
        required={required}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
      />
    </div>
  );
}
