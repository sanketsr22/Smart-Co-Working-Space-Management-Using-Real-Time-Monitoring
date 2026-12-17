'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatCurrency } from '@/lib/constants';

export default function AdminModal({ onSpaceChanged, onClose }) {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('users');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await api.getAdminOverview();
      setData(res);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E2DFD7] px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-[#FBECE6] px-2.5 py-0.5 text-xs font-bold text-accent">
              Admin Controls
            </span>
            <h2 className="mt-1 font-display text-lg font-bold text-ink sm:text-xl">
              Platform KPIs, Governance &amp; Notification Logs
            </h2>
          </div>
          <button type="button" onClick={onClose} className="h-8 w-8 shrink-0 rounded-full border border-[#E2DFD7] text-sm hover:bg-muted">✕</button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-6">
          {error && <div className="mb-4 rounded-lg bg-red-50 p-3 text-xs font-semibold text-red-700">{error}</div>}

          {!data ? (
            <div className="py-10 text-center text-sm text-[#5A606B]">Loading admin overview...</div>
          ) : (
            <>
              <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                <div className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3">
                  <span className="text-[11px] uppercase text-[#828894]">Registered Users</span>
                  <div className="font-display text-xl font-extrabold text-ink">
                    {data.kpis?.registeredUsers ?? data.users.length}
                  </div>
                </div>
                <div className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3">
                  <span className="text-[11px] uppercase text-[#828894]">Search-to-Booking</span>
                  <div className="font-display text-xl font-extrabold text-accent">
                    {data.kpis?.searchToBookingConversionRate ?? 0}%
                  </div>
                </div>
                <div className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3">
                  <span className="text-[11px] uppercase text-[#828894]">Avg Match Accuracy</span>
                  <div className="font-display text-xl font-extrabold text-emeraldBrand">
                    {data.kpis?.avgMatchAccuracyScore ?? 0}%
                  </div>
                </div>
                <div className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3">
                  <span className="text-[11px] uppercase text-[#828894]">Booking Completion</span>
                  <div className="font-display text-xl font-extrabold text-ink">
                    {data.kpis?.bookingCompletionRate ?? 0}%
                  </div>
                </div>
                <div className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3">
                  <span className="text-[11px] uppercase text-[#828894]">User Satisfaction</span>
                  <div className="font-display text-xl font-extrabold text-emeraldBrand">
                    {data.kpis?.userSatisfactionScore ?? 4.8} / 5
                  </div>
                </div>
                <div className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3">
                  <span className="text-[11px] uppercase text-[#828894]">Booked Volume</span>
                  <div className="font-display text-xl font-extrabold text-emeraldBrand">
                    {formatCurrency(data.bookingStats.booked_volume)}
                  </div>
                </div>
              </div>

              <div className="mb-4 flex flex-nowrap gap-2 overflow-x-auto border-b border-[#E2DFD7] pb-3 sm:flex-wrap sm:overflow-visible">
                {[
                  { id: 'users', label: `Users (${data.users.length})` },
                  { id: 'spaces', label: `Spaces (${data.spaces.length})` },
                  { id: 'support', label: `Customer Care (${data.supportTickets?.length || 0})` },
                  { id: 'notifications', label: `Email/SMS Logs (${data.notifications.length})` }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold ${tab === t.id ? 'bg-ink text-white' : 'bg-muted text-[#5A606B]'}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {tab === 'users' && (
                <div className="space-y-2">
                  {data.users.map((u) => (
                    <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2DFD7] p-3 text-xs">
                      <div>
                        <strong className="text-ink">{u.name}</strong> ({u.email})
                        <div className="text-[#5A606B]">{u.company || 'Independent'} · {u.phone || 'No phone'}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={u.role}
                          onChange={async (e) => {
                            await api.adminUpdateUser(u.id, { role: e.target.value });
                            load();
                          }}
                          className="rounded border border-[#CCC7BC] bg-surface px-2 py-1"
                        >
                          <option value="user">user</option>
                          <option value="owner">owner</option>
                          <option value="admin">admin</option>
                        </select>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.adminUpdateUser(u.id, { isActive: !u.is_active });
                            load();
                          }}
                          className={`rounded px-2.5 py-1 font-semibold ${u.is_active ? 'bg-[#E4F4EE] text-emeraldBrand' : 'bg-red-50 text-red-700'}`}
                        >
                          {u.is_active ? 'Active' : 'Suspended'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'spaces' && (
                <div className="space-y-2">
                  {data.spaces.map((s) => (
                    <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2DFD7] p-3 text-xs">
                      <div>
                        <strong className="text-ink">{s.name}</strong> · {s.provider_name}
                        <div className="text-[#5A606B]">{s.location} · {s.available_units}/{s.total_units} open · {s.utilization_pct}% utilized</div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await api.adminVerifySpace(s.id, !s.verified);
                            load();
                            onSpaceChanged();
                          }}
                          className={`rounded px-2.5 py-1 font-semibold ${s.verified ? 'bg-[#E4F4EE] text-emeraldBrand' : 'bg-muted text-ink'}`}
                        >
                          {s.verified ? 'Verified' : 'Unverified'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.adminDeleteSpace(s.id);
                            load();
                            onSpaceChanged();
                          }}
                          className="rounded border border-red-200 px-2.5 py-1 font-semibold text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'support' && (
                <div className="space-y-2.5">
                  {(data.supportTickets || []).map((t) => (
                    <div key={t.id} className="rounded-xl border border-[#E2DFD7] p-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <strong className="text-ink">{t.ticket_ref} · {t.category}</strong> ({t.name} · {t.email})
                          <div className="font-semibold text-ink">{t.subject}</div>
                          <p className="text-[#5A606B]">{t.message}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            t.status === 'resolved'
                              ? 'bg-[#E4F4EE] text-emeraldBrand'
                              : t.status === 'in_progress'
                                ? 'bg-[#FFF4DF] text-[#B26B00]'
                                : 'bg-[#FBECE6] text-accent'
                          }`}>
                            {t.status.replace('_', ' ')}
                          </span>
                          {t.status !== 'resolved' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await api.updateSupportTicket(t.id, {
                                  status: 'resolved',
                                  resolutionNote: 'Resolved by WorkAtlas Customer Care.'
                                });
                                load();
                              }}
                              className="rounded-lg bg-emeraldBrand px-2.5 py-1 font-semibold text-white"
                            >
                              Mark Resolved
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'notifications' && (
                <div className="space-y-2">
                  {data.notifications.map((n) => (
                    <div key={n.id} className="rounded-xl border border-[#E2DFD7] p-3 text-xs">
                      <div className="flex justify-between">
                        <span className="rounded-full bg-muted px-2 py-0.5 font-bold uppercase">{n.channel} · {n.event_type}</span>
                        <span className="text-[#5A606B]">{n.recipient}</span>
                      </div>
                      <p className="mt-1 text-ink">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
