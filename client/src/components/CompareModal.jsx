'use client';

import { AMENITIES, formatCurrency, getCompanyImage, tierLabel } from '@/lib/constants';

export default function CompareModal({ spaces, onBook, onClose }) {
  if (!spaces || spaces.length < 2) return null;

  const rows = [
    { label: 'Provider / Brand', render: (s) => <strong>{s.providerName || 'WorkAtlas Partner'}</strong> },
    { label: 'Tier', render: (s) => tierLabel(s.tier) },
    { label: 'District', render: (s) => s.location },
    {
      label: 'Real-Time Availability',
      render: (s) => `${s.availability} (${s.availableUnits ?? 3}/${s.totalUnits ?? 5} open)`
    },
    {
      label: 'Smart Match',
      render: (s) =>
        s.match ? (
          <strong>{s.match.score >= 82 ? 'Top Match' : s.match.score >= 62 ? 'Good Fit' : 'Close Option'}</strong>
        ) : (
          'Not matched yet'
        )
    },
    { label: 'Capacity (Persons)', render: (s) => `${s.personsMin}–${s.personsMax} people` },
    { label: 'Area Size', render: (s) => `${s.areaSqFt.toLocaleString()} sq ft` },
    {
      label: 'Sq Ft / Max Person',
      render: (s) => `${Math.round(s.areaSqFt / s.personsMax)} sq ft/person`
    },
    { label: 'Monthly Price', render: (s) => <strong>{formatCurrency(s.monthlyPrice)}/mo</strong> },
    { label: 'Day Pass', render: (s) => `${formatCurrency(s.dayPassPrice)}/day` },
    { label: 'Work Style', render: (s) => <span className="capitalize">{s.workStyle}</span> },
    { label: 'Rating', render: (s) => `★ ${s.rating.toFixed(1)} (${s.reviewCount})` }
  ];

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-2 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E2DFD7] px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-ink sm:text-xl">
              Compare Amenities &amp; Specs Across Providers
            </h2>
            <p className="mt-0.5 text-xs text-[#5A606B] sm:text-sm">
              Evaluate capacity, real-time availability, monthly cost, and amenities side-by-side.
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

        <div className="overflow-auto p-3 sm:p-6">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-[#CCC7BC]">
                <th className="sticky left-0 z-10 w-36 bg-surface p-2.5 font-bold text-ink sm:w-44 sm:p-3">Specification</th>
                {spaces.map((s) => (
                  <th key={s.id} className="p-3 align-top">
                    <div className="mb-2 aspect-[16/10] w-36 overflow-hidden rounded-lg border border-[#E2DFD7] bg-muted sm:w-44">
                      <img
                        src={getCompanyImage(s)}
                        alt={`${s.providerName || 'WorkAtlas'} — ${s.name}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="text-[11px] font-bold uppercase text-accent">
                      {s.providerName || 'Partner'}
                    </div>
                    <div className="font-display text-base font-bold text-ink">{s.name}</div>
                    <button
                      type="button"
                      onClick={() => onBook(s, 'instant')}
                      className="mt-2 rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2C3038]"
                    >
                      Book Space
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-[#E2DFD7]">
                  <th className="sticky left-0 z-10 bg-[#FAF9F5] p-2.5 font-semibold text-ink sm:p-3">{r.label}</th>
                  {spaces.map((s) => (
                    <td key={s.id} className="p-3 text-[#5A606B]">
                      {r.render(s)}
                    </td>
                  ))}
                </tr>
              ))}
              {AMENITIES.map((amenity) => (
                <tr key={amenity} className="border-b border-[#E2DFD7]">
                  <th className="sticky left-0 z-10 bg-[#FAF9F5] p-2.5 font-semibold text-ink sm:p-3">{amenity}</th>
                  {spaces.map((s) => (
                    <td key={s.id} className="p-3">
                      {s.amenities.includes(amenity) ? (
                        <span className="font-bold text-emeraldBrand">✓ Included</span>
                      ) : (
                        <span className="text-[#828894]">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
