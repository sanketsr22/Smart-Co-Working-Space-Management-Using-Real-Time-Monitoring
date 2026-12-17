'use client';

import { useState } from 'react';
import { AMENITIES, CITIES, LOCATIONS, formatCurrency, getCompanyImage, tierLabel } from '@/lib/constants';

export default function ProviderPortalModal({
  spaces,
  bookings,
  inquiries = [],
  user,
  apiConnected,
  onUpdateAvailability,
  onCreateSpace,
  onDeleteSpace,
  onUpdateBookingStatus,
  onRespondBooking,
  onReplyInquiry,
  onOpenAuth,
  onClose
}) {
  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const [activeTab, setActiveTab] = useState(pendingCount > 0 ? 'inbox' : 'utilization');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [inqDrafts, setInqDrafts] = useState({});
  const [newSpace, setNewSpace] = useState({
    name: '',
    providerName: user?.company || 'Foundry Collective',
    city: CITIES[0],
    tier: 'startup',
    location: LOCATIONS[0],
    address: '',
    personsMin: 4,
    personsMax: 12,
    areaSqFt: 1100,
    monthlyPrice: 75000,
    totalUnits: 4,
    workStyle: 'collaborative',
    amenities: ['High-Speed Fiber Wi-Fi', 'Meeting Rooms', '24/7 Access', 'Ergonomic Seating'],
    highlights: ''
  });
  const [statusMsg, setStatusMsg] = useState('');

  const totalUnits = spaces.reduce((s, sp) => s + (sp.totalUnits ?? 5), 0);
  const availUnits = spaces.reduce((s, sp) => s + (sp.availableUnits ?? 3), 0);
  const avgUtil =
    spaces.length > 0
      ? Math.round(spaces.reduce((s, sp) => s + (sp.utilizationPct ?? 50), 0) / spaces.length)
      : 0;

  const isOwnerSignedIn = user && (user.role === 'owner' || user.role === 'provider' || user.role === 'admin');

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      await onCreateSpace({
        ...newSpace,
        imageUrl: getCompanyImage(newSpace),
        personsMin: Number(newSpace.personsMin),
        personsMax: Number(newSpace.personsMax),
        areaSqFt: Number(newSpace.areaSqFt),
        monthlyPrice: Number(newSpace.monthlyPrice),
        totalUnits: Number(newSpace.totalUnits)
      });
      setStatusMsg('New workspace listing published!');
      setActiveTab('utilization');
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-2 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E2DFD7] px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-[#FBECE6] px-2.5 py-0.5 text-xs font-bold text-accent">
              Owner &amp; Manager Dashboard
            </span>
            <h2 className="mt-1 font-display text-lg font-bold text-ink sm:text-xl">
              Utilization, Listings &amp; Booking Confirmations
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 shrink-0 rounded-full border border-[#E2DFD7] text-sm text-ink hover:bg-muted"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-6">
          {!isOwnerSignedIn && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B26B00]/30 bg-[#FFF4DF] p-3.5 text-xs text-[#704400]">
              <span>
                Please sign in with a <strong>Space Owner</strong> account (e.g.{' '}
                <strong>kavya@workatlas.in</strong>) to review requests and manage space utilization.
              </span>
              <button
                type="button"
                onClick={onOpenAuth}
                className="rounded-lg bg-ink px-3 py-1.5 font-semibold text-white"
              >
                Sign In as Owner
              </button>
            </div>
          )}

          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3.5">
              <span className="text-[11px] uppercase text-[#828894]">Listings</span>
              <div className="mt-1 font-display text-2xl font-extrabold text-ink">{spaces.length}</div>
            </div>
            <div className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3.5">
              <span className="text-[11px] uppercase text-[#828894]">Avg Utilization</span>
              <div className="mt-1 font-display text-2xl font-extrabold text-emeraldBrand">{avgUtil}%</div>
            </div>
            <div className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3.5">
              <span className="text-[11px] uppercase text-[#828894]">Open Units</span>
              <div className="mt-1 font-display text-2xl font-extrabold text-ink">
                {availUnits} <span className="text-sm font-medium text-[#5A606B]">/ {totalUnits}</span>
              </div>
            </div>
            <div className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3.5">
              <span className="text-[11px] uppercase text-[#828894]">Bookings &amp; Inquiries</span>
              <div className="mt-1 font-display text-2xl font-extrabold text-accent">{bookings.length}</div>
            </div>
          </div>

          <div className="mb-4 flex flex-nowrap gap-2 overflow-x-auto border-b border-[#E2DFD7] pb-3 sm:flex-wrap sm:overflow-visible">
            {[
              { id: 'utilization', label: 'Live Availability & Listings' },
              { id: 'inbox', label: `Bookings (${bookings.length})` },
              { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
              { id: 'add', label: '+ Publish New Space' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`shrink-0 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                  activeTab === t.id ? 'bg-ink text-white' : 'bg-muted text-[#5A606B] hover:text-ink'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {statusMsg && (
            <div className="mb-4 rounded-lg bg-[#E4F4EE] px-3 py-2 text-xs font-semibold text-emeraldBrand">
              {statusMsg}
            </div>
          )}

          {activeTab === 'utilization' && (
            <div className="space-y-2.5">
              {spaces.map((sp) => {
                const avail = sp.availableUnits ?? 3;
                const total = sp.totalUnits ?? 5;
                const util = sp.utilizationPct ?? Math.round(((total - avail) / total) * 100);
                return (
                  <div
                    key={sp.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2DFD7] p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={getCompanyImage(sp)}
                        alt={sp.providerName || sp.name}
                        loading="lazy"
                        className="h-12 w-20 shrink-0 rounded-lg border border-[#E2DFD7] object-cover"
                      />
                      <div>
                        <div className="text-[11px] font-bold uppercase text-accent">
                          {sp.providerName} · {tierLabel(sp.tier)}
                        </div>
                        <div className="font-display text-sm font-bold text-ink">{sp.name}</div>
                        <div className="text-xs text-[#5A606B]">
                          {sp.city || 'Bengaluru'} · {sp.location} · {formatCurrency(sp.monthlyPrice)}/mo · {sp.personsMax} max ppl
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="w-28">
                        <div className="mb-1 flex justify-between text-[11px] font-semibold">
                          <span>Utilization</span>
                          <span>{util}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div className="h-full bg-emeraldBrand" style={{ width: `${util}%` }} />
                        </div>
                      </div>

                      <div className="flex items-center gap-1 text-xs">
                        <button
                          type="button"
                          onClick={() => onUpdateAvailability(sp.id, Math.max(0, avail - 1), total)}
                          className="h-7 w-7 rounded border border-[#CCC7BC] font-bold hover:bg-muted"
                        >
                          -
                        </button>
                        <span className="min-w-[60px] text-center font-bold">{avail} / {total}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateAvailability(sp.id, Math.min(total, avail + 1), total)}
                          className="h-7 w-7 rounded border border-[#CCC7BC] font-bold hover:bg-muted"
                        >
                          +
                        </button>
                      </div>

                      {isOwnerSignedIn && (
                        <button
                          type="button"
                          onClick={() => onDeleteSpace(sp.id)}
                          className="rounded border border-red-200 px-2 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'inbox' && (
            <div className="space-y-3">
              {bookings.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#CCC7BC] p-8 text-center text-sm text-[#5A606B]">
                  No booking or inquiry requests yet.
                </div>
              ) : (
                bookings.map((b) => (
                  <div key={b.id || b.refId} className="rounded-xl border border-[#E2DFD7] p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold uppercase">
                          {b.refId} · {b.type} · {b.status}
                        </span>
                        <h3 className="mt-1 font-display text-sm font-bold text-ink">
                          {b.spaceName} — {b.company} ({b.headcount} ppl)
                        </h3>
                        <p className="text-xs text-[#5A606B]">
                          {b.contactName} ({b.contactEmail}) · Start: {String(b.startDate).slice(0, 10)}
                        </p>
                      </div>

                      {b.status === 'pending' && (
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateBookingStatus(b, 'confirmed', replyDrafts[b.id || b.refId])}
                            className="rounded bg-emeraldBrand px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#145541]"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateBookingStatus(b, 'declined', replyDrafts[b.id || b.refId])}
                            className="rounded border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                      {b.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => onUpdateBookingStatus(b, 'completed', replyDrafts[b.id || b.refId])}
                          className="rounded bg-ink px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>

                    {b.expectations && Object.keys(b.expectations).length > 0 && (
                      <div className="mt-2.5 rounded-lg bg-[#FAF9F5] p-2.5 text-xs text-[#5A606B]">
                        <strong className="text-ink">Expectations:</strong>{' '}
                        {[
                          b.expectations.layoutPreference,
                          b.expectations.networkNeeds,
                          b.expectations.accessHours
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                        {b.expectations.customNotes && (
                          <div className="mt-1 italic">“{b.expectations.customNotes}”</div>
                        )}
                      </div>
                    )}

                    {b.providerResponse ? (
                      <div className="mt-2 rounded-lg bg-[#E4F4EE] p-2.5 text-xs text-[#134E3C]">
                        <strong>Sent Reply:</strong> {b.providerResponse}
                      </div>
                    ) : (
                      <div className="mt-2.5 flex gap-2">
                        <input
                          type="text"
                          value={replyDrafts[b.id || b.refId] || ''}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [b.id || b.refId]: e.target.value
                            }))
                          }
                          placeholder="Reply to client expectations (triggers Email/SMS)..."
                          className="flex-1 rounded-lg border border-[#CCC7BC] px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            const text = replyDrafts[b.id || b.refId];
                            if (!text?.trim()) return;
                            await onRespondBooking(b, text.trim());
                          }}
                          className="rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Send Reply
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'inquiries' && (
            <div className="space-y-3">
              {inquiries.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#CCC7BC] p-8 text-center text-sm text-[#5A606B]">
                  No inquiries yet.
                </div>
              ) : (
                inquiries.map((inq) => (
                  <div key={inq.id || inq.refId} className="rounded-xl border border-[#E2DFD7] p-4 text-xs">
                    <div className="flex justify-between">
                      <span className="rounded-full bg-muted px-2 py-0.5 font-bold uppercase">{inq.refId} · {inq.status}</span>
                      <span className="text-[#5A606B]">{inq.spaceName} · {inq.teamSize} seats</span>
                    </div>
                    <div className="mt-1 font-bold text-ink">{inq.contactName} ({inq.contactEmail})</div>
                    <p className="mt-1 text-[#5A606B]">{inq.message}</p>
                    {inq.ownerReply ? (
                      <div className="mt-2 rounded-lg bg-[#E4F4EE] p-2 text-[#134E3C]">
                        <strong>Sent Reply:</strong> {inq.ownerReply}
                      </div>
                    ) : (
                      <div className="mt-2 flex gap-2">
                        <input
                          type="text"
                          value={inqDrafts[inq.id] || ''}
                          onChange={(e) => setInqDrafts((p) => ({ ...p, [inq.id]: e.target.value }))}
                          placeholder="Reply to inquiry (sends Email/SMS)..."
                          className="flex-1 rounded-lg border border-[#CCC7BC] px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => inqDrafts[inq.id]?.trim() && onReplyInquiry?.(inq, inqDrafts[inq.id].trim())}
                          className="rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Reply
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'add' && (
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Space Name</label>
                  <input
                    type="text"
                    required
                    value={newSpace.name}
                    onChange={(e) => setNewSpace({ ...newSpace, name: e.target.value })}
                    placeholder="e.g., Foundry Skyline Pod"
                    className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Provider Brand</label>
                  <input
                    type="text"
                    required
                    value={newSpace.providerName}
                    onChange={(e) => setNewSpace({ ...newSpace, providerName: e.target.value })}
                    className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Tier</label>
                  <select
                    value={newSpace.tier}
                    onChange={(e) => setNewSpace({ ...newSpace, tier: e.target.value })}
                    className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm"
                  >
                    <option value="individual">Solo / Remote</option>
                    <option value="startup">Startup Suite</option>
                    <option value="enterprise">Enterprise Wing</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">City</label>
                  <select
                    value={newSpace.city}
                    onChange={(e) => setNewSpace({ ...newSpace, city: e.target.value })}
                    className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Location District</label>
                  <select
                    value={newSpace.location}
                    onChange={(e) => setNewSpace({ ...newSpace, location: e.target.value })}
                    className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm"
                  >
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Street Address</label>
                  <input
                    type="text"
                    required
                    value={newSpace.address}
                    onChange={(e) => setNewSpace({ ...newSpace, address: e.target.value })}
                    placeholder="350 Howard St, Floor 6"
                    className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Total Units</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newSpace.totalUnits}
                    onChange={(e) => setNewSpace({ ...newSpace, totalUnits: e.target.value })}
                    className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Min / Max Persons</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min="1"
                      required
                      value={newSpace.personsMin}
                      onChange={(e) => setNewSpace({ ...newSpace, personsMin: e.target.value })}
                      className="rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                    />
                    <input
                      type="number"
                      min="1"
                      required
                      value={newSpace.personsMax}
                      onChange={(e) => setNewSpace({ ...newSpace, personsMax: e.target.value })}
                      className="rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Area (sq ft) &amp; Price (₹/mo)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min="50"
                      required
                      value={newSpace.areaSqFt}
                      onChange={(e) => setNewSpace({ ...newSpace, areaSqFt: e.target.value })}
                      className="rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                    />
                    <input
                      type="number"
                      min="100"
                      required
                      value={newSpace.monthlyPrice}
                      onChange={(e) => setNewSpace({ ...newSpace, monthlyPrice: e.target.value })}
                      className="rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-ink">Included Amenities</label>
                <div className="grid gap-1.5 sm:grid-cols-3">
                  {AMENITIES.map((a) => (
                    <label key={a} className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={newSpace.amenities.includes(a)}
                        onChange={() =>
                          setNewSpace((prev) => ({
                            ...prev,
                            amenities: prev.amenities.includes(a)
                              ? prev.amenities.filter((x) => x !== a)
                              : [...prev.amenities, a]
                          }))
                        }
                        className="accent-[#C85A32]"
                      />
                      {a}
                    </label>
                  ))}
                </div>
              </div>

              <textarea
                rows="2"
                value={newSpace.highlights}
                onChange={(e) => setNewSpace({ ...newSpace, highlights: e.target.value })}
                placeholder="Describe layout, natural light, or target team profile..."
                className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
              />

              <button
                type="submit"
                className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B04A25]"
              >
                Publish Workspace Listing
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
