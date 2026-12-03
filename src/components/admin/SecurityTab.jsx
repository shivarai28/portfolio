import React, { useState } from 'react';
import { KeyRound, RotateCcw } from 'lucide-react';
import { api } from '../../lib/api';

export default function SecurityTab({ onReload, notify }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.changePassword({ currentPassword, newPassword });
      notify('success', res.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      notify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleResetSeed = async () => {
    if (
      !window.confirm(
        'Reset all portfolio fields back to the original seeded data from your old portfolio?'
      )
    ) {
      return;
    }
    try {
      await api.resetSeed();
      await onReload();
      notify('success', 'Portfolio reset to initial seeded details.');
    } catch (err) {
      notify('error', err.message);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <form onSubmit={handlePasswordChange} className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-5 h-5 text-cyan-300" />
          <h3 className="font-display font-bold text-white">Change Admin Password</h3>
        </div>
        <div>
          <label className="block text-xs font-mono text-slate-400 mb-1">
            Current Password
          </label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-slate-400 mb-1">
            New Password (min 6 chars)
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm text-white"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 font-semibold text-sm cursor-pointer"
        >
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </form>

      <div className="glass-card rounded-2xl p-6 space-y-4 flex flex-col justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <RotateCcw className="w-5 h-5 text-amber-400" />
            <h3 className="font-display font-bold text-white">Restore Initial Data</h3>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            If you want to revert edits and re-import the baseline data extracted from
            your previous portfolio, click below. Contact messages and your admin
            password are preserved.
          </p>
        </div>
        <button
          onClick={handleResetSeed}
          className="self-start px-5 py-2.5 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-400/30 hover:bg-amber-500/25 text-sm font-medium cursor-pointer"
        >
          Restore Default Seed Data
        </button>
      </div>
    </div>
  );
}
