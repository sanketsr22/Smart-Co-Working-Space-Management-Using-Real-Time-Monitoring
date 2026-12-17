'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function ProfileModal({ user, apiConnected, localNotifications = [], onUpdated, onClose }) {
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    company: user?.company || '',
    jobTitle: user?.job_title || '',
    teamSize: user?.team_size || 1,
    bio: user?.bio || ''
  });
  const [notifications, setNotifications] = useState(localNotifications);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!apiConnected || !user) {
      setNotifications(localNotifications);
      return;
    }
    api.getMyNotifications().then((res) => {
      if (Array.isArray(res.notifications)) setNotifications(res.notifications);
    }).catch(() => {});
  }, [apiConnected, user, localNotifications]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      if (apiConnected) {
        const res = await api.updateProfile({ ...form, teamSize: Number(form.teamSize) });
        onUpdated(res.user);
      } else {
        onUpdated({ ...user, ...form, job_title: form.jobTitle, team_size: Number(form.teamSize) });
      }
      setMsg('Profile updated.');
    } catch (err) {
      setMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-2 backdrop-blur-sm sm:p-4" role="dialog" aria-modal="true">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E2DFD7] px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold uppercase text-ink">
              Role: {user.role}
            </span>
            <h2 className="mt-1 font-display text-lg font-bold text-ink sm:text-xl">{user.name} — Profile &amp; Alerts</h2>
          </div>
          <button type="button" onClick={onClose} className="h-8 w-8 shrink-0 rounded-full border border-[#E2DFD7] text-sm hover:bg-muted">✕</button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-6">
          <div className="mb-4 flex flex-nowrap gap-2 overflow-x-auto border-b border-[#E2DFD7] pb-3 sm:flex-wrap sm:overflow-visible">
            <button
              type="button"
              onClick={() => setTab('profile')}
              className={`shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-bold ${tab === 'profile' ? 'bg-ink text-white' : 'bg-muted text-[#5A606B]'}`}
            >
              Profile Settings
            </button>
            <button
              type="button"
              onClick={() => setTab('alerts')}
              className={`shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-bold ${tab === 'alerts' ? 'bg-ink text-white' : 'bg-muted text-[#5A606B]'}`}
            >
              Email &amp; SMS Logs ({notifications.length})
            </button>
          </div>

          {msg && <div className="mb-3 rounded-lg bg-[#E4F4EE] px-3 py-2 text-xs font-semibold text-emeraldBrand">{msg}</div>}

          {tab === 'profile' ? (
            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Full Name</label>
                  <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Phone (SMS Alerts)</label>
                  <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Company</label>
                  <input type="text" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Job Title</label>
                  <input type="text" value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Team Size</label>
                  <input type="number" min="1" value={form.teamSize} onChange={(e) => setForm({ ...form, teamSize: e.target.value })} className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-ink">Bio / Workspace Needs</label>
                <textarea rows="2" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm" />
              </div>
              <button type="submit" disabled={saving} className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white">
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          ) : (
            <div className="space-y-2.5">
              {notifications.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#CCC7BC] p-8 text-center text-xs text-[#5A606B]">
                  No Email or SMS notifications logged yet. Book a space or send a meeting request to trigger notifications.
                </div>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} className="rounded-xl border border-[#E2DFD7] p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="rounded-full bg-muted px-2 py-0.5 font-bold uppercase">{n.channel} · {n.event_type}</span>
                      <span className="text-[#828894]">{n.recipient}</span>
                    </div>
                    {n.subject && <div className="mt-1 font-bold text-ink">{n.subject}</div>}
                    <p className="mt-0.5 text-[#5A606B]">{n.message}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
