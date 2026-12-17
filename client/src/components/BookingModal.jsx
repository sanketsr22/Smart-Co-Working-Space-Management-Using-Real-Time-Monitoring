'use client';

import { useState } from 'react';
import { ADDONS, formatCurrency, tierLabel } from '@/lib/constants';
import { getTermPricing } from '@/lib/smartMatch';

export default function BookingModal({
  space,
  initialMode = 'instant',
  user,
  onConfirm,
  onViewBookings,
  onOpenOwnerReview,
  onClose
}) {
  const defaultDate = new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0];

  const [mode, setMode] = useState(initialMode);
  const [contactName, setContactName] = useState(user?.name || '');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [company, setCompany] = useState(user?.company || '');
  const [headcount, setHeadcount] = useState(space ? space.personsMin : 1);
  const [startDate, setStartDate] = useState(defaultDate);
  const [bookingTime, setBookingTime] = useState('Full Day (09:00 AM - 06:00 PM)');
  const [term, setTerm] = useState('monthly');
  const [tourTime, setTourTime] = useState('10:00 AM');
  const [addonIds, setAddonIds] = useState([]);
  const [layoutPreference, setLayoutPreference] = useState('Open cluster + meeting access');
  const [networkNeeds, setNetworkNeeds] = useState('Standard high-speed fiber Wi-Fi');
  const [accessHours, setAccessHours] = useState('Standard business + keycard 24/7');
  const [customNotes, setCustomNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  if (!space) return null;

  const isInstant = mode === 'instant';
  const isTour = mode === 'tour';
  const availUnits = space.availableUnits ?? 3;
  const base = getTermPricing(space, term);
  const addonTotal = ADDONS.filter((a) => addonIds.includes(a.id)).reduce(
    (sum, a) => sum + (term === 'daily' ? a.daily : a.monthly),
    0
  );
  const totalDue = !isInstant ? 0 : Math.round(base.monthlyEquiv + addonTotal);

  const toggleAddon = (id) => {
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const booking = await onConfirm({
        spaceId: space.id,
        spaceName: space.name,
        providerName: space.providerName,
        location: space.location,
        type: mode,
        contactName,
        contactEmail,
        contactPhone: contactPhone.trim() || null,
        company: company || 'Independent',
        headcount: Number(headcount),
        startDate,
        bookingTime: isTour ? tourTime : bookingTime,
        term: isInstant ? term : null,
        tourTime: isTour ? tourTime : null,
        addonIds: isInstant ? addonIds : [],
        expectations: {
          layoutPreference,
          networkNeeds,
          accessHours,
          customNotes: customNotes.trim() || 'None specified'
        },
        notes: customNotes.trim() || null,
        totalDue
      });
      setConfirmed(booking);
    } catch (err) {
      setError(err.message || 'Unable to complete reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E2DFD7] px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-ink">
                {space.providerName || 'Partner'} · {tierLabel(space.tier)}
              </span>
              <span className="inline-block rounded-full bg-[#E4F4EE] px-2.5 py-0.5 text-xs font-bold text-emeraldBrand">
                {availUnits} units open
              </span>
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-ink">{space.name}</h2>
            <p className="mt-0.5 text-xs text-[#5A606B]">
              {space.location} · {space.personsMin}–{space.personsMax} persons ·{' '}
              {space.areaSqFt.toLocaleString()} sq ft
            </p>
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
          {confirmed ? (
            <div className="py-4 text-center">
              <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-[#E4F4EE] text-2xl font-extrabold text-emeraldBrand">
                ✓
              </div>
              <h3 className="font-display text-xl font-bold text-ink">
                {confirmed.type === 'tour'
                  ? 'Tour Request Sent!'
                  : confirmed.type === 'inquiry'
                    ? 'Inquiry Sent to Space Owner!'
                    : 'Booking Request Sent for Approval!'}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5A606B]">
                Reference <strong>{confirmed.refId}</strong> is <strong>pending review</strong> by{' '}
                <strong>{space.providerName || 'the space owner'}</strong>. You will receive an Email
                {confirmed.contactPhone ? ' & SMS' : ''} notification once approved or updated.
              </p>

              <div className="mx-auto mt-5 max-w-md rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-4 text-left text-xs">
                <div className="flex justify-between py-1">
                  <span className="text-[#5A606B]">Status</span>
                  <strong className="capitalize text-ink">{confirmed.status}</strong>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#5A606B]">Team Size</span>
                  <span>{confirmed.headcount} people</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#5A606B]">Layout Expectation</span>
                  <span>{confirmed.expectations?.layoutPreference}</span>
                </div>
                {confirmed.type === 'instant' && (
                  <div className="mt-2 flex justify-between border-t border-[#E2DFD7] pt-2 text-sm font-extrabold text-ink">
                    <span>Total Reserved</span>
                    <span>{formatCurrency(confirmed.totalDue)}</span>
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                {onOpenOwnerReview && (
                  <button
                    type="button"
                    onClick={onOpenOwnerReview}
                    className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-[#B04A25]"
                  >
                    Owner Review &amp; Approve →
                  </button>
                )}
                <button
                  type="button"
                  onClick={onViewBookings}
                  className="rounded-lg border border-[#CCC7BC] px-4 py-2 text-sm font-semibold text-ink hover:bg-muted"
                >
                  View Bookings
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-[#2C3038]"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  disabled={availUnits <= 0}
                  onClick={() => setMode('instant')}
                  className={`rounded-lg border p-2.5 text-left transition disabled:opacity-50 ${
                    mode === 'instant' ? 'border-accent bg-[#FBECE6]' : 'border-[#CCC7BC] bg-[#FAF9F5]'
                  }`}
                >
                  <strong className="block text-xs text-ink">Booking Request</strong>
                  <span className="text-[11px] text-[#5A606B]">
                    {availUnits > 0 ? 'Pending owner approval' : 'Waitlist only'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('tour')}
                  className={`rounded-lg border p-2.5 text-left transition ${
                    mode === 'tour' ? 'border-accent bg-[#FBECE6]' : 'border-[#CCC7BC] bg-[#FAF9F5]'
                  }`}
                >
                  <strong className="block text-xs text-ink">Guided Tour</strong>
                  <span className="text-[11px] text-[#5A606B]">30-min walkthrough</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('inquiry')}
                  className={`rounded-lg border p-2.5 text-left transition ${
                    mode === 'inquiry' ? 'border-accent bg-[#FBECE6]' : 'border-[#CCC7BC] bg-[#FAF9F5]'
                  }`}
                >
                  <strong className="block text-xs text-ink">Custom Inquiry</strong>
                  <span className="text-[11px] text-[#5A606B]">Discuss custom terms</span>
                </button>
              </div>

              {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Full Name</label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Sanket Rathod"
                      className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Work Email (Notifications)</label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="40sanketrathod@gmail.com"
                      className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Mobile Phone (SMS Alerts)</label>
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Company / Org</label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Optional for freelancers"
                      className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Team Size</label>
                    <input
                      type="number"
                      min="1"
                      max={space.personsMax}
                      required
                      value={headcount}
                      onChange={(e) => setHeadcount(e.target.value)}
                      className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">
                      {isTour ? 'Tour Date' : 'Move-In / Target Date'}
                    </label>
                    <input
                      type="date"
                      required
                      min={defaultDate}
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                    />
                  </div>

                  {isTour && (
                    <div>
                      <label className="mb-1 block text-xs font-bold text-ink">Time Slot</label>
                      <select
                        value={tourTime}
                        onChange={(e) => setTourTime(e.target.value)}
                        className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm"
                      >
                        <option value="10:00 AM">10:00 AM</option>
                        <option value="1:30 PM">1:30 PM</option>
                        <option value="4:00 PM">4:00 PM</option>
                      </select>
                    </div>
                  )}

                  {isInstant && (
                    <>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-ink">Booking Time Slot</label>
                        <select
                          value={bookingTime}
                          onChange={(e) => setBookingTime(e.target.value)}
                          className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm"
                        >
                          <option value="Full Day (09:00 AM - 06:00 PM)">Full Day (09:00 AM - 06:00 PM)</option>
                          <option value="09:00 AM - 01:00 PM">Morning (09:00 AM - 01:00 PM)</option>
                          <option value="02:00 PM - 06:00 PM">Afternoon (02:00 PM - 06:00 PM)</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-ink">Booking Term</label>
                        <select
                          value={term}
                          onChange={(e) => setTerm(e.target.value)}
                          className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm"
                        >
                          <option value="daily">Day Pass ({formatCurrency(space.dayPassPrice)}/day)</option>
                          <option value="monthly">Monthly ({formatCurrency(space.monthlyPrice)}/mo)</option>
                          <option value="6m">6-Month (-8%)</option>
                          <option value="12m">12-Month (-15%)</option>
                        </select>
                      </div>
                    </>
                  )}
                </div>

                <div className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3.5">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-ink">
                    Expectations for {space.providerName || 'Provider'}
                  </h3>
                  <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-[#5A606B]">Layout Setup</label>
                      <select
                        value={layoutPreference}
                        onChange={(e) => setLayoutPreference(e.target.value)}
                        className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-2.5 py-1.5 text-xs"
                      >
                        <option value="Open cluster + meeting access">Open cluster + meeting access</option>
                        <option value="Quiet acoustic focus desks">Quiet acoustic focus desks</option>
                        <option value="Executive private suite">Executive private suite</option>
                        <option value="Modular sprint pods + whiteboards">Modular sprint pods</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-[#5A606B]">Network &amp; IT</label>
                      <select
                        value={networkNeeds}
                        onChange={(e) => setNetworkNeeds(e.target.value)}
                        className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-2.5 py-1.5 text-xs"
                      >
                        <option value="Standard high-speed fiber Wi-Fi">Standard fiber Wi-Fi</option>
                        <option value="Dedicated static IP & VLAN">Dedicated static IP &amp; VLAN</option>
                        <option value="Hardwired Ethernet at every desk">Hardwired Ethernet ports</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-[#5A606B]">Access Hours</label>
                      <select
                        value={accessHours}
                        onChange={(e) => setAccessHours(e.target.value)}
                        className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-2.5 py-1.5 text-xs"
                      >
                        <option value="Standard business + keycard 24/7">24/7 keycard access</option>
                        <option value="Weekdays 8 AM – 7 PM">Weekdays 8 AM – 7 PM</option>
                        <option value="Hybrid 3 days/week rotation">Hybrid 3 days/week</option>
                      </select>
                    </div>
                  </div>
                  <textarea
                    rows="2"
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    placeholder="Share seating, network, or onboarding requests..."
                    className="mt-2.5 w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-1.5 text-xs"
                  />
                </div>

                {isInstant && (
                  <>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {ADDONS.map((addon) => (
                        <label
                          key={addon.id}
                          className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-[#E2DFD7] px-3 py-2 text-xs"
                        >
                          <span className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={addonIds.includes(addon.id)}
                              onChange={() => toggleAddon(addon.id)}
                              className="accent-[#C85A32]"
                            />
                            {addon.label}
                          </span>
                          <strong>
                            {term === 'daily'
                              ? addon.daily > 0 ? `+${formatCurrency(addon.daily)}/d` : 'Mo. only'
                              : `+${formatCurrency(addon.monthly)}/mo`}
                          </strong>
                        </label>
                      ))}
                    </div>

                    <div className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-4 text-xs">
                      <div className="flex justify-between py-1 text-[#5A606B]">
                        <span>Base ({base.unitLabel})</span>
                        <span>{formatCurrency(base.monthlyEquiv)}{term === 'daily' ? '/day' : '/mo'}</span>
                      </div>
                      <div className="flex justify-between py-1 text-[#5A606B]">
                        <span>Add-Ons ({addonIds.length})</span>
                        <span>{formatCurrency(addonTotal)}{term === 'daily' ? '/day' : '/mo'}</span>
                      </div>
                      <div className="mt-2 flex justify-between border-t border-[#E2DFD7] pt-2 text-sm font-extrabold text-ink">
                        <span>Due on Start Date</span>
                        <span>{formatCurrency(totalDue)}</span>
                      </div>
                    </div>
                  </>
                )}

                <div className="flex justify-end gap-2.5 border-t border-[#E2DFD7] pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-[#CCC7BC] px-4 py-2 text-sm font-semibold text-ink hover:bg-muted"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 ${
                      isInstant ? 'bg-ink hover:bg-[#2C3038]' : 'bg-accent hover:bg-[#B04A25]'
                    }`}
                  >
                    {submitting
                      ? 'Submitting...'
                      : mode === 'inquiry'
                        ? 'Send Inquiry Request'
                        : isTour
                          ? 'Request Guided Tour'
                          : 'Send Booking Request'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
