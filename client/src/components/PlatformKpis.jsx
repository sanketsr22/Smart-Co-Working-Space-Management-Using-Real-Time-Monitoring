'use client';

export default function PlatformKpis({
  kpis,
  live = false,
  onOpenSmartMatch,
  onOpenBookings,
  onSortTopRated,
  onExploreCatalog
}) {
  if (!kpis) return null;

  const items = [
    {
      label: 'Registered Users',
      value: String(kpis.registeredUsers ?? 0),
      sub: 'Active members & owners',
      tone: 'text-ink',
      onClick: onExploreCatalog
    },
    {
      label: 'Search-to-Booking Rate',
      value: `${kpis.searchToBookingConversionRate ?? 0}%`,
      sub: `${kpis.activeBookings ?? 0} bookings / ${kpis.totalSearches ?? 0} searches`,
      tone: 'text-accent',
      onClick: onExploreCatalog
    },
    {
      label: 'Avg Match Accuracy',
      value: `${kpis.avgMatchAccuracyScore ?? 0}%`,
      sub: `Across ${kpis.matchRuns ?? 0} Smart Match runs`,
      tone: 'text-emeraldBrand',
      onClick: onOpenSmartMatch
    },
    {
      label: 'Booking Completion Rate',
      value: `${kpis.bookingCompletionRate ?? 0}%`,
      sub: `${kpis.completedBookings ?? 0} of ${kpis.totalBookings ?? 0} bookings completed`,
      tone: 'text-ink',
      onClick: onOpenBookings
    },
    {
      label: 'User Satisfaction Score',
      value: `${kpis.userSatisfactionScore ?? 4.8} / 5`,
      sub: `${kpis.userSatisfactionPct ?? 96}% positive (${kpis.reviewCount ?? 0} reviews)`,
      tone: 'text-emeraldBrand',
      onClick: onSortTopRated
    }
  ];

  return (
    <section aria-label="Platform Key Performance Indicators" className="mx-auto w-full max-w-[1320px] px-4 pt-6">
      <div className="rounded-2xl border border-[#E2DFD7] bg-surface p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-ink">
              Key Performance Indicators (KPIs)
            </h2>
            <p className="text-xs text-[#5A606B]">
              Platform adoption, conversion, match accuracy, booking completion &amp; member satisfaction
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              live ? 'bg-[#E4F4EE] text-emeraldBrand' : 'bg-muted text-[#5A606B]'
            }`}
          >
            {live ? '● Live Metrics' : 'Platform Snapshot'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3 text-left transition hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-sm active:scale-[0.98] ${
                idx === 4 ? 'col-span-2 sm:col-span-1' : ''
              }`}
            >
              <span className="block text-[11px] font-semibold text-[#5A606B]">{item.label}</span>
              <div className={`mt-1 font-display text-xl font-extrabold sm:text-2xl ${item.tone}`}>
                {item.value}
              </div>
              <span className="mt-0.5 block text-[11px] text-[#828894]">{item.sub}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
