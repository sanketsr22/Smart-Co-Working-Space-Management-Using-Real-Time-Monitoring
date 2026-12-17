'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatCurrency, getCompanyImage, tierLabel } from '@/lib/constants';
import { getTermPricing } from '@/lib/smartMatch';

export default function SpaceDetailModal({
  space,
  user,
  isCompared,
  isSaved = false,
  onToggleCompare,
  onToggleSave,
  onReviewAdded,
  onOpenCustomerCare,
  onBook,
  onClose
}) {
  const [term, setTerm] = useState('monthly');
  const [detailTab, setDetailTab] = useState('overview');
  const [schedules, setSchedules] = useState([]);
  const [reviewsList, setReviewsList] = useState(space?.reviews || []);
  const [fbScore, setFbScore] = useState(5);
  const [fbRole, setFbRole] = useState(user?.job_title || '');
  const [fbText, setFbText] = useState('');
  const [fbStatus, setFbStatus] = useState('');
  const [fbSubmitting, setFbSubmitting] = useState(false);

  useEffect(() => {
    setReviewsList(space?.reviews || []);
  }, [space?.id, space?.reviews]);

  useEffect(() => {
    if (!space?.id) return;
    api.getSpaceAvailability(space.id).then((res) => {
      if (Array.isArray(res.schedules)) setSchedules(res.schedules);
    }).catch(() => {});
  }, [space?.id]);

  if (!space) return null;

  const feedbackTags = ['Quiet & Focused', 'Fast Wi-Fi', 'Helpful Staff', 'Clean Rooms', 'Great Coffee & Chai'];

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!fbText.trim()) return;
    setFbSubmitting(true);
    setFbStatus('');
    try {
      const res = await api.submitSpaceReview(space.id, {
        score: fbScore,
        author: user?.name || 'Verified Member',
        role: fbRole.trim() || user?.company || 'Workspace Member',
        text: fbText.trim()
      });
      setReviewsList((prev) => [res.review, ...prev]);
      setFbText('');
      setFbStatus('Thank you! Your feedback updated this workspace rating & User Satisfaction KPI.');
      onReviewAdded?.(res);
    } catch {
      const localRev = {
        author: user?.name || 'Verified Member',
        role: fbRole.trim() || 'Workspace Member',
        score: fbScore,
        text: fbText.trim()
      };
      setReviewsList((prev) => [localRev, ...prev]);
      setFbText('');
      setFbStatus('Thank you! Your feedback has been recorded.');
    } finally {
      setFbSubmitting(false);
    }
  };

  const termPricing = getTermPricing(space, term);
  const perPersonMonthly = Math.round(termPricing.monthlyEquiv / space.personsMax);
  const pricePerSqFt = Math.round(space.monthlyPrice / Math.max(1, space.areaSqFt));
  const { bg, primary, accent } = space.palette || {
    bg: '#E7ECE8',
    primary: '#224A3E',
    accent: '#C85A32'
  };

  const zoneCoords = [
    { x: 24, y: 24, w: 230, h: 112 },
    { x: 268, y: 24, w: 188, h: 72 },
    { x: 268, y: 108, w: 188, h: 68 },
    { x: 24, y: 148, w: 230, h: 48 }
  ];

  const availUnits = space.availableUnits ?? 3;
  const totalUnits = space.totalUnits ?? 5;
  const utilPct = space.utilizationPct ?? Math.round(((totalUnits - availUnits) / totalUnits) * 100);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-2 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E2DFD7] px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-ink">
                {space.providerName || 'WorkAtlas Partner'}
              </span>
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-ink">
                {tierLabel(space.tier)}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  space.limited
                    ? 'bg-[#FFF4DF] text-[#B26B00]'
                    : 'bg-[#E4F4EE] text-emeraldBrand'
                }`}
              >
                {space.availability} ({availUnits}/{totalUnits} open · {utilPct}% utilized)
              </span>
              {space.match && (
                <span className="rounded-full bg-[#FBECE6] px-2.5 py-0.5 text-xs font-bold text-accent">
                  ✦ {space.match.score >= 82 ? 'Top Smart Match' : 'Smart Match Pick'}
                </span>
              )}
            </div>
            <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">{space.name}</h2>
            <p className="mt-0.5 text-xs text-[#5A606B] sm:text-sm">
              {space.location} · {space.address} · ★ {space.rating.toFixed(1)} ({space.reviewCount} reviews)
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

        <div className="grid gap-4 overflow-y-auto p-4 sm:gap-6 sm:p-6 lg:grid-cols-[1.25fr_0.95fr]">
          <div>
            <div className="relative mb-4 aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#E2DFD7] bg-muted">
              <img
                src={getCompanyImage(space)}
                alt={`${space.providerName || 'WorkAtlas'} — ${space.name}`}
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent px-4 py-2.5 text-xs font-semibold text-white">
                <span>{space.providerName || 'WorkAtlas Partner'}</span>
                <span>{space.city || 'India'} · {space.location}</span>
              </div>
            </div>

            <div className="mb-4 grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-[#E2DFD7] bg-[#FAF9F5] p-2.5">
                <span className="block text-[10px] font-semibold uppercase text-[#828894]">Cost / Seat</span>
                <strong className="font-display text-sm text-ink">{formatCurrency(perPersonMonthly)}/mo</strong>
              </div>
              <div className="rounded-lg border border-[#E2DFD7] bg-[#FAF9F5] p-2.5">
                <span className="block text-[10px] font-semibold uppercase text-[#828894]">Rate / Sq Ft</span>
                <strong className="font-display text-sm text-ink">{formatCurrency(pricePerSqFt)}/sq ft</strong>
              </div>
              <div className="rounded-lg border border-[#E2DFD7] bg-[#FAF9F5] p-2.5">
                <span className="block text-[10px] font-semibold uppercase text-[#828894]">Space / Seat</span>
                <strong className="font-display text-sm text-ink">{Math.round(space.areaSqFt / space.personsMax)} sq ft</strong>
              </div>
            </div>

            <div className="mb-3 flex flex-nowrap gap-1.5 overflow-x-auto border-b border-[#E2DFD7] pb-2.5 sm:flex-wrap sm:overflow-visible">
              {[
                { id: 'overview', label: 'Floor Plan & Specs' },
                { id: 'schedule', label: 'Availability Schedule' },
                { id: 'amenities', label: `Amenities (${space.amenities.length})` },
                { id: 'reviews', label: `Feedback (${reviewsList.length})` }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDetailTab(t.id)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    detailTab === t.id ? 'bg-ink text-white' : 'bg-muted text-[#5A606B] hover:text-ink'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {detailTab === 'overview' && (
              <>
                <div className="mb-4 rounded-xl border border-[#E2DFD7] bg-[#F9F8F4] p-4">
                  <div className="mb-2.5 flex items-center justify-between text-xs text-[#5A606B]">
                    <strong className="text-ink">Architectural Zone Layout</strong>
                    <span>
                      {space.areaSqFt.toLocaleString()} sq ft · {space.personsMin}–{space.personsMax} persons
                    </span>
                  </div>
                  <svg viewBox="0 0 480 220" className="h-auto w-full" role="img" aria-label="Floor plan">
                    <rect width="480" height="220" rx="10" fill={bg} />
                    <rect
                      x="10"
                      y="10"
                      width="460"
                      height="200"
                      rx="8"
                      fill="none"
                      stroke={primary}
                      strokeOpacity="0.3"
                      strokeWidth="2"
                    />
                    {(space.zones || []).slice(0, 4).map((zone, idx) => {
                      const c = zoneCoords[idx];
                      const isAccent = idx === 1;
                      return (
                        <g key={zone}>
                          <rect
                            x={c.x}
                            y={c.y}
                            width={c.w}
                            height={c.h}
                            rx="6"
                            fill={isAccent ? accent : '#FFFFFF'}
                            fillOpacity={isAccent ? '0.14' : '0.88'}
                            stroke={isAccent ? accent : primary}
                            strokeOpacity="0.45"
                            strokeWidth="1.5"
                          />
                          <text
                            x={c.x + 12}
                            y={c.y + 24}
                            fontSize="11"
                            fontWeight="700"
                            fill={primary}
                          >
                            {zone}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="mb-4 grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-[#E2DFD7] bg-[#FAF9F5] p-3">
                    <span className="block text-[11px] uppercase text-[#828894]">Capacity</span>
                    <span className="text-sm font-bold text-ink">
                      {space.personsMin}–{space.personsMax} People
                    </span>
                  </div>
                  <div className="rounded-lg border border-[#E2DFD7] bg-[#FAF9F5] p-3">
                    <span className="block text-[11px] uppercase text-[#828894]">Floor Area</span>
                    <span className="text-sm font-bold text-ink">
                      {space.areaSqFt.toLocaleString()} sq ft ({Math.round(space.areaSqFt / space.personsMax)} sq ft/seat)
                    </span>
                  </div>
                  <div className="rounded-lg border border-[#E2DFD7] bg-[#FAF9F5] p-3">
                    <span className="block text-[11px] uppercase text-[#828894]">Ceiling &amp; Daylight</span>
                    <span className="text-sm font-bold text-ink">
                      {space.ceilingHeight} · {space.naturalLight}
                    </span>
                  </div>
                  <div className="rounded-lg border border-[#E2DFD7] bg-[#FAF9F5] p-3">
                    <span className="block text-[11px] uppercase text-[#828894]">Real-Time Availability</span>
                    <span className="text-sm font-bold text-ink">
                      {availUnits} of {totalUnits} units open
                    </span>
                  </div>
                </div>

                <p className="text-sm text-[#5A606B]">{space.highlights}</p>
              </>
            )}

            {detailTab === 'schedule' && (
              <div className="space-y-2 rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-4">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <strong className="text-ink">Upcoming Availability Schedule</strong>
                  <span className="text-[#5A606B]">Status: available / booked</span>
                </div>
                {schedules.length > 0 ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {schedules.slice(0, 8).map((slot) => (
                      <div key={slot.id} className="flex items-center justify-between rounded-lg border border-[#E2DFD7] bg-surface px-3 py-2 text-xs">
                        <div>
                          <div className="font-bold text-ink">{String(slot.scheduleDate).slice(0, 10)}</div>
                          <div className="text-[11px] text-[#5A606B]">{slot.timeSlot}</div>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            slot.status === 'booked'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-[#E4F4EE] text-emeraldBrand'
                          }`}
                        >
                          {slot.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-[#5A606B]">
                    Live schedule: {availUnits} of {totalUnits} units currently <strong>{availUnits > 0 ? 'available' : 'booked'}</strong>.
                  </div>
                )}
              </div>
            )}

            {detailTab === 'amenities' && (
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-4">
                {space.amenities.map((a) => (
                  <div key={a} className="flex items-center gap-2 text-xs font-medium text-ink">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-[#E4F4EE] text-[11px] font-bold text-emeraldBrand">✓</span>
                    {a}
                  </div>
                ))}
              </div>
            )}

            {detailTab === 'reviews' && (
              <div className="space-y-3">
                <form onSubmit={handleFeedbackSubmit} className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-xs text-ink">Share Your Experience &amp; Feedback</strong>
                    <div className="flex items-center gap-1" role="group" aria-label="Star rating">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setFbScore(star)}
                          className={`text-base transition ${star <= fbScore ? 'text-[#D97706]' : 'text-[#CCC7BC]'}`}
                          aria-label={`${star} stars`}
                        >
                          ★
                        </button>
                      ))}
                      <span className="ml-1 text-xs font-bold text-ink">{fbScore}.0</span>
                    </div>
                  </div>

                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {feedbackTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setFbText((prev) => (prev ? `${prev.trim()} · ${tag}` : tag))}
                        className="rounded-full border border-[#E2DFD7] bg-surface px-2.5 py-0.5 text-[11px] font-medium text-[#5A606B] hover:border-accent hover:text-accent"
                      >
                        + {tag}
                      </button>
                    ))}
                  </div>

                  <div className="grid gap-2 sm:grid-cols-[0.8fr_1.4fr]">
                    <input
                      type="text"
                      value={fbRole}
                      onChange={(e) => setFbRole(e.target.value)}
                      placeholder="Your role (e.g. Founder)"
                      className="rounded-lg border border-[#CCC7BC] bg-surface px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={fbText}
                      onChange={(e) => setFbText(e.target.value)}
                      placeholder="What did you like or what can be better?"
                      className="rounded-lg border border-[#CCC7BC] bg-surface px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  {fbStatus && (
                    <div className="mt-2 rounded bg-[#E4F4EE] px-2.5 py-1.5 text-[11px] font-semibold text-emeraldBrand">
                      {fbStatus}
                    </div>
                  )}

                  <div className="mt-2.5 flex justify-end">
                    <button
                      type="submit"
                      disabled={fbSubmitting}
                      className="rounded-lg bg-ink px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2C3038] disabled:opacity-60"
                    >
                      {fbSubmitting ? 'Submitting...' : 'Submit Feedback'}
                    </button>
                  </div>
                </form>

                {reviewsList.length > 0 ? (
                  reviewsList.map((r, i) => (
                    <div key={r.id || i} className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3.5 text-xs">
                      <div className="mb-1 flex justify-between text-[#828894]">
                        <strong className="text-ink">
                          {r.author} · {r.role}
                        </strong>
                        <span className="font-bold text-ink">★ {Number(r.score).toFixed(1)}</span>
                      </div>
                      <p className="text-[#5A606B]">{r.text}</p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-[#CCC7BC] p-6 text-center text-xs text-[#5A606B]">
                    No reviews yet. Be the first to share feedback!
                  </div>
                )}
              </div>
            )}
          </div>

          <div>
            <div className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-5">
              <h3 className="font-display text-base font-bold text-ink">
                Transparent Pricing Calculator
              </h3>
              <p className="mt-0.5 text-xs text-[#5A606B]">
                Select lease flexibility to preview savings.
              </p>

              <div className="my-3.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {[
                  { id: 'daily', label: 'Day Pass' },
                  { id: 'monthly', label: 'Monthly' },
                  { id: '6m', label: '6 Mos (-8%)' },
                  { id: '12m', label: '12 Mos (-15%)' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTerm(opt.id)}
                    className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                      term === opt.id
                        ? 'border-ink bg-ink text-white'
                        : 'border-[#CCC7BC] bg-surface text-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 text-xs text-[#5A606B]">
                <div className="flex justify-between py-1">
                  <span>Plan</span>
                  <strong className="text-ink">{termPricing.unitLabel}</strong>
                </div>
                <div className="flex justify-between py-1">
                  <span>Rate</span>
                  <span>
                    {formatCurrency(termPricing.monthlyEquiv)}
                    {term === 'daily' ? '/day' : '/month'}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Cost per max seat</span>
                  <span>
                    {term === 'daily'
                      ? `${formatCurrency(space.dayPassPrice / space.personsMax)}/day`
                      : `${formatCurrency(perPersonMonthly)}/mo`}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Terms</span>
                  <span className="font-semibold text-emeraldBrand">{termPricing.discountLabel}</span>
                </div>
                <div className="flex justify-between border-t border-[#E2DFD7] pt-2.5 text-base font-extrabold text-ink">
                  <span>Estimated Commitment</span>
                  <span>{formatCurrency(termPricing.total)}</span>
                </div>
              </div>

              <div className="mt-4 grid gap-2">
                <button
                  type="button"
                  onClick={() => onBook(space, availUnits > 0 ? 'instant' : 'inquiry')}
                  className="w-full rounded-lg bg-ink py-2.5 text-sm font-semibold text-white hover:bg-[#2C3038]"
                >
                  {availUnits > 0 ? 'Send Booking Request' : 'Send Inquiry / Waitlist'}
                </button>
                <button
                  type="button"
                  onClick={() => onBook(space, 'tour')}
                  className="w-full rounded-lg bg-accent py-2.5 text-sm font-semibold text-white hover:bg-[#B04A25]"
                >
                  Schedule a Guided Tour
                </button>
                <button
                  type="button"
                  onClick={() => onToggleCompare(space.id)}
                  className="w-full rounded-lg border border-[#CCC7BC] bg-surface py-2.5 text-sm font-semibold text-ink hover:border-ink"
                >
                  {isCompared ? '✓ Added to Comparison' : '+ Add to Side-by-Side Compare'}
                </button>
                {onToggleSave && (
                  <button
                    type="button"
                    onClick={() => onToggleSave(space.id)}
                    className={`w-full rounded-lg border py-2.5 text-sm font-semibold transition ${
                      isSaved
                        ? 'border-accent bg-[#FBECE6] text-accent'
                        : 'border-[#CCC7BC] bg-surface text-ink hover:border-accent'
                    }`}
                  >
                    {isSaved ? '♥ Shortlisted Company' : '♡ Shortlist Company'}
                  </button>
                )}
                {onOpenCustomerCare && (
                  <button
                    type="button"
                    onClick={() => onOpenCustomerCare(space.id)}
                    className="w-full rounded-lg border border-emeraldBrand/30 bg-[#E4F4EE]/60 py-2 text-xs font-semibold text-[#134E3C] transition hover:bg-[#E4F4EE]"
                  >
                    Need help? Ask Customer Care
                  </button>
                )}
              </div>
            </div>

            {space.match && (
              <div
                className={`mt-4 rounded-xl border p-4 text-xs ${
                  space.match.score >= 82
                    ? 'border-emeraldBrand/20 bg-[#E4F4EE] text-[#134E3C]'
                    : 'border-[#B26B00]/20 bg-[#FFF4DF] text-[#704400]'
                }`}
              >
                <strong>✦ Why this space fits your team</strong>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  {space.match.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                  {space.match.tradeoffs.map((t, i) => (
                    <li key={`t-${i}`}>Good to know: {t}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
