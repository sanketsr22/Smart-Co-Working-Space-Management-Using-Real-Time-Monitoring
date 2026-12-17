'use client';

import { useMemo, useState } from 'react';
import { CITIES, LOCATIONS, SEGMENT_CONTENT, formatCurrency, tierLabel } from '@/lib/constants';

export default function HeroSection({
  segment = 'all',
  spaces = [],
  onQuickSearch,
  onSelectCity,
  selectedCity = 'all',
  onOpenWizard,
  onClearMatch,
  onExploreCatalog,
  smartMatchProfile,
  totalSpaces
}) {
  const [search, setSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [persons, setPersons] = useState('');
  const [budget, setBudget] = useState('');
  const content = SEGMENT_CONTENT[segment] || SEGMENT_CONTENT.all;

  const suggestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    const pool = [
      ...CITIES.map((c) => ({ label: c, kind: 'City' })),
      ...LOCATIONS.map((l) => ({ label: l, kind: 'District' })),
      ...spaces.slice(0, 20).map((s) => ({ label: s.name, kind: s.city }))
    ];
    if (!q) return pool.slice(0, 6);
    return pool
      .filter((item) => item.label.toLowerCase().includes(q) || item.kind.toLowerCase().includes(q))
      .slice(0, 6);
  }, [search, spaces]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onQuickSearch({
      search,
      persons: persons ? Number(persons) : 0,
      maxBudget: budget ? Number(budget) : 700000
    });
  };

  return (
    <section
      id="top"
      className="border-b border-[#E2DFD7] bg-gradient-to-b from-[#FAF9F5] to-canvas py-9"
    >
      <div className="mx-auto grid w-full max-w-[1320px] gap-7 px-4 lg:grid-cols-[1.45fr_0.95fr]">
        <div>
          <div className="mb-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-accent">
              {content.eyebrow}
            </span>
          </div>

          <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
            {content.headline}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#5A606B]">
            {content.subtitle}
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-5 grid gap-2.5 rounded-2xl border border-[#E2DFD7] bg-surface p-3.5 shadow-md sm:grid-cols-2 lg:grid-cols-[1.35fr_0.85fr_0.95fr_auto] lg:items-end"
          >
            <div className="relative flex flex-col gap-1">
              <label htmlFor="hero-search" className="text-[11px] font-bold uppercase tracking-wider text-[#5A606B]">
                Location or Space
              </label>
              <input
                id="hero-search"
                type="text"
                value={search}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 160)}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder={content.searchPlaceholder}
                className="rounded-lg border border-[#E2DFD7] bg-[#FCFBF9] px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                autoComplete="off"
              />
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-30 mt-1 max-h-56 overflow-y-auto rounded-xl border border-[#E2DFD7] bg-surface p-1.5 shadow-xl">
                  {suggestions.map((item) => (
                    <button
                      key={`${item.kind}-${item.label}`}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setSearch(item.label);
                        setShowSuggestions(false);
                        onQuickSearch({
                          search: item.label,
                          persons: persons ? Number(persons) : 0,
                          maxBudget: budget ? Number(budget) : 700000
                        });
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-ink transition hover:bg-muted"
                    >
                      <span className="truncate font-semibold">{item.label}</span>
                      <span className="shrink-0 rounded bg-[#FAF9F5] px-1.5 py-0.5 text-[10px] font-semibold text-[#828894]">
                        {item.kind}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="hero-persons" className="text-[11px] font-bold uppercase tracking-wider text-[#5A606B]">
                Team Size
              </label>
              <input
                id="hero-persons"
                type="number"
                min="1"
                max="150"
                value={persons}
                onChange={(e) => setPersons(e.target.value)}
                placeholder={content.personsPlaceholder}
                className="rounded-lg border border-[#E2DFD7] bg-[#FCFBF9] px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="hero-budget" className="text-[11px] font-bold uppercase tracking-wider text-[#5A606B]">
                Max Budget (₹/mo)
              </label>
              <input
                id="hero-budget"
                type="number"
                min="5000"
                step="1000"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder={content.budgetPlaceholder}
                className="rounded-lg border border-[#E2DFD7] bg-[#FCFBF9] px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2C3038] active:scale-[0.98] sm:col-span-2 lg:col-span-1"
            >
              Find Spaces
            </button>
          </form>

          <div className="mt-4 flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-[#5A606B]">
              Popular Cities:
            </span>
            {CITIES.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => onSelectCity?.(selectedCity === city ? 'all' : city)}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition active:scale-95 ${
                  selectedCity === city
                    ? 'border-accent bg-[#FBECE6] text-accent'
                    : 'border-[#E2DFD7] bg-surface text-ink hover:border-ink'
                }`}
              >
                {city}
              </button>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {content.stats.map((st, idx) => (
              <span key={idx} className="rounded-full border border-[#E2DFD7] bg-surface px-3.5 py-1 text-xs text-[#5A606B]">
                <strong className="text-ink">{idx === 0 && segment === 'all' ? totalSpaces : st.bold}</strong> {st.label}
              </span>
            ))}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {content.highlights.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => {
                  if (item.title.toLowerCase().includes('match')) onOpenWizard?.();
                  else onExploreCatalog?.();
                }}
                className="rounded-xl border border-[#E2DFD7] bg-surface/85 px-3.5 py-2.5 text-left transition hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-sm"
              >
                <div className="font-display text-xs font-bold text-ink">{item.title}</div>
                <div className="mt-0.5 text-[11px] text-[#5A606B]">{item.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <aside className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#181B20] via-[#20252C] to-[#2C201C] p-6 text-[#F4F3EF] shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBECE6] px-3 py-1 text-xs font-bold text-accent">
              ✦ Smart Match
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                smartMatchProfile
                  ? 'bg-emeraldBrand/25 text-[#7CE4BE]'
                  : 'bg-white/10 text-[#D0D5DD]'
              }`}
            >
              {smartMatchProfile ? '● Matched to Your Needs' : 'Quick 1-Min Guide'}
            </span>
          </div>

          <div>
            <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-white">
              {content.smartMatchTitle}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#C4C9D2]">
              {content.smartMatchPitch}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.05] p-3">
              <div className="text-[11px] font-bold text-[#7CE4BE]">Your Team Size</div>
              <div className="mt-1 text-[11px] text-[#E4E7EC]">Fits today &amp; room to grow</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.05] p-3">
              <div className="text-[11px] font-bold text-[#F5B096]">Monthly Budget</div>
              <div className="mt-1 text-[11px] text-[#E4E7EC]">Keeps costs in your range</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.05] p-3">
              <div className="text-[11px] font-bold text-[#7CE4BE]">Room to Work</div>
              <div className="mt-1 text-[11px] text-[#E4E7EC]">Comfortable space per desk</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.05] p-3">
              <div className="text-[11px] font-bold text-[#F5B096]">Location &amp; Perks</div>
              <div className="mt-1 text-[11px] text-[#E4E7EC]">City, Wi-Fi, hours &amp; amenities</div>
            </div>
          </div>

          {smartMatchProfile && (
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-black/20 p-2.5">
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold">
                {tierLabel(smartMatchProfile.orgType)}
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold">
                {smartMatchProfile.persons} ppl
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold">
                {Number(smartMatchProfile.area).toLocaleString()} sq ft
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold">
                ≤ {formatCurrency(smartMatchProfile.budget)}/mo
              </span>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onOpenWizard}
              className="w-full rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#B04A25]"
            >
              ✦ Find My Best Match
            </button>
            {smartMatchProfile && (
              <button
                type="button"
                onClick={onClearMatch}
                className="w-full rounded-lg px-4 py-1.5 text-xs font-semibold text-[#D2D6DE] transition hover:bg-white/10 hover:text-white"
              >
                Reset Match Results
              </button>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
