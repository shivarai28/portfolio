import React, { useState } from 'react';
import { Edit3, Plus, Save, Trash2, X } from 'lucide-react';
import { api } from '../../lib/api';

/** Generic CRUD panel for flat portfolio collections (skills, services, experience, education, socials). */
export default function CollectionManager({
  title,
  resource,
  items,
  fields,
  emptyItem,
  renderSubtitle,
  onReload,
  notify,
}) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyItem);
  const [saving, setSaving] = useState(false);

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({ ...emptyItem, ...item });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyItem);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.updateItem(resource, editingId, form);
        notify('success', `Updated ${title} entry.`);
      } else {
        await api.createItem(resource, form);
        notify('success', `Added new ${title} entry.`);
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
      await api.deleteItem(resource, id);
      if (editingId === id) resetForm();
      notify('success', `Deleted ${title} entry.`);
      await onReload();
    } catch (err) {
      notify('error', err.message);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5">
        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-white">
              {editingId ? `Edit ${title}` : `Add ${title}`}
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

          {fields.map((f) => (
            <div key={f.key}>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">
                {f.label}
              </label>
              {f.type === 'textarea' ? (
                <textarea
                  rows={3}
                  required={f.required}
                  value={form[f.key] ?? ''}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              ) : f.type === 'select' ? (
                <select
                  value={form[f.key] ?? ''}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                >
                  {f.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={f.type || 'text'}
                  required={f.required}
                  min={f.min}
                  max={f.max}
                  value={form[f.key] ?? ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      [f.key]:
                        f.type === 'number' ? Number(e.target.value) : e.target.value,
                    })
                  }
                  className={`w-full rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400 ${
                    f.type === 'color' ? 'h-10 p-1 cursor-pointer' : 'px-3.5 py-2.5'
                  }`}
                />
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 font-semibold text-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {saving ? 'Saving...' : editingId ? 'Save Changes' : `Add ${title}`}
          </button>
        </form>
      </div>

      <div className="lg:col-span-7 space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="glass-card rounded-2xl p-4 flex items-start justify-between gap-4"
          >
            <div className="min-w-0">
              <p className="font-display font-semibold text-white truncate">
                {item[fields[0].key]}
              </p>
              <p className="text-xs text-slate-400 mt-1">{renderSubtitle(item)}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => startEdit(item)}
                className="p-2 rounded-lg text-cyan-300 hover:bg-cyan-500/15 cursor-pointer"
                title="Edit"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(item.id)}
                className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-400">
            No {title.toLowerCase()} entries yet.
          </div>
        )}
      </div>
    </div>
  );
}
