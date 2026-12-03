import React from 'react';
import { Check, Mail, RotateCcw, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';

export default function MessagesTab({ messages, onReload, notify }) {
  const toggleRead = async (msg) => {
    try {
      await api.markMessageRead(msg.id, !msg.isRead);
      await onReload();
    } catch (err) {
      notify('error', err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteMessage(id);
      notify('success', 'Message deleted.');
      await onReload();
    } catch (err) {
      notify('error', err.message);
    }
  };

  return (
    <div className="space-y-4">
      {messages.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center text-slate-400 space-y-2">
          <Mail className="w-8 h-8 mx-auto text-slate-500" />
          <p className="text-sm">No contact messages yet.</p>
        </div>
      ) : (
        messages.map((msg) => (
          <div
            key={msg.id}
            className={`glass-card rounded-2xl p-5 border min-w-0 ${
              msg.isRead ? 'border-slate-800 opacity-75' : 'border-cyan-400/40'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display font-semibold text-white">
                    {msg.fullname}
                  </span>
                  {!msg.isRead && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-400 text-slate-950 font-bold">
                      NEW
                    </span>
                  )}
                </div>
                <p className="text-xs text-cyan-300 font-mono">
                  {msg.email} • {msg.createdAt}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleRead(msg)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  {msg.isRead ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" /> Mark Unread
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" /> Mark Read
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleDelete(msg.id)}
                  className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
              {msg.message}
            </p>
          </div>
        ))
      )}
    </div>
  );
}
