'use client';

import { useEffect, useRef, useState } from 'react';
import { AMENITIES, CITIES, LOCATIONS, formatCurrency } from '@/lib/constants';

export default function FilterSidebar({ filters, providers = [], onChange, onReset }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const asideRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    const aside = asideRef.current;
    if (!aside) return undefined;

    const handleWheel = (e) => {
      if (window.innerWidth < 1024) return;
      const scroller = scrollRef.current;
      if (!scroller || scroller.scrollHeight <= scroller.clientHeight) return;

      e.preventDefault();
      const deltaY = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      scroller.scrollTop += deltaY;
    };

    aside.addEventListener('wheel', handleWheel, { passive: false });
    return () => aside.removeEventListener('wheel', handleWheel);
  }, []);

  const activeCount = [
    filters.city && filters.city !== 'all',
    filters.segment && filters.segment !== 'all',
    filters.location && filters.location !== 'all',
    filters.provider && filters.provider !== 'all',
    Boolean(filters.onlyAvailable),
    Number(filters.persons) > 0,
    Number(filters.minArea) > 0,
    Number(filters.maxBudget) < 700000,
    ...(filters.amenities || []),
  ].filter(Boolean).length;

  const toggleAmenity = (amenity) => {
    const exists = filters.amenities.includes(amenity);
    const next = exists
      ? filters.amenities.filter((a) => a !== amenity)
      : [...filters.amenities, amenity];
    onChange({ amenities: next });
  };

  return (
    <aside
      ref={asideRef}
      className="rounded-xl border border-[#E2DFD7] bg-surface p-4 shadow-sm sm:p-5 lg:sticky lg:top-[86px] lg:flex lg:max-h-[calc(100vh-106px)] lg:flex-col"
    >
      <div className={`shrink-0 flex items-center justify-between ${mobileOpen ? 'mb-4 border-b border-[#E2DFD7] pb-3.5' : 'lg:mb-4 lg:border-b lg:border-[#E2DFD7] lg:pb-3.5'}`}>
        <div className="flex items-center gap-2">
          <h2 className="font-display text-base font-bold text-ink">Filters</h2>
          {activeCount > 0 && (
            <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-bold text-accent">
              {activeCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-semibold text-accent hover:underline"
          >
            Reset all
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg border border-[#CCC7BC] bg-paper px-2.5 py-1 text-xs font-semibold text-ink lg:hidden"
          >
            {mobileOpen ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className={`${mobileOpen ? 'block' : 'hidden'} space-y-4 lg:block lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:pr-1.5`}
      >
        <div>
          <label htmlFor="f-tier" className="mb-1.5 block text-xs font-bold text-ink">
            Target User / Workspace Tier
          </label>
          <select
            id="f-tier"
            value={filters.segment}
            onChange={(e) => onChange({ segment: e.target.value })}
            className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="all">All Tiers (Solo, Startup, Enterprise)</option>
            <option value="individual">Freelancers &amp; Remote Workers</option>
            <option value="startup">Startups &amp; Small Teams</option>
            <option value="enterprise">Enterprises &amp; Full Floors</option>
          </select>
        </div>

        <div>
          <label htmlFor="f-city" className="mb-1.5 block text-xs font-bold text-ink">
            City
          </label>
          <select
            id="f-city"
            value={filters.city}
            onChange={(e) => onChange({ city: e.target.value })}
            className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="all">All Cities ({CITIES.length})</option>
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="f-location" className="mb-1.5 block text-xs font-bold text-ink">
            Location / District
          </label>
          <select
            id="f-location"
            value={filters.location}
            onChange={(e) => onChange({ location: e.target.value })}
            className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="all">All Locations</option>
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        {providers.length > 0 && (
          <div>
            <label htmlFor="f-provider" className="mb-1.5 block text-xs font-bold text-ink">
              Space Provider
            </label>
            <select
              id="f-provider"
              value={filters.provider}
              onChange={(e) => onChange({ provider: e.target.value })}
              className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm text-ink"
            >
              <option value="all">All Providers</option>
              {providers.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        )}

        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E2DFD7] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold text-ink">
          <span>Only Real-Time Available</span>
          <input
            type="checkbox"
            checked={Boolean(filters.onlyAvailable)}
            onChange={(e) => onChange({ onlyAvailable: e.target.checked })}
            className="h-4 w-4 accent-[#C85A32]"
          />
        </label>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="f-persons" className="text-xs font-bold text-ink">
              Number of Persons
            </label>
            <span className="text-xs font-bold text-accent">
              {filters.persons === 0 ? 'Any' : `${filters.persons}+ ppl`}
            </span>
          </div>
          <input
            id="f-persons"
            type="range"
            min="0"
            max="100"
            step="1"
            value={filters.persons}
            onChange={(e) => onChange({ persons: Number(e.target.value) })}
            className="w-full accent-[#C85A32]"
          />
          <div className="flex justify-between text-[11px] text-[#828894]">
            <span>Any</span>
            <span>25</span>
            <span>50</span>
            <span>100+</span>
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="f-area" className="text-xs font-bold text-ink">
              Min Area Size (sq ft)
            </label>
            <span className="text-xs font-bold text-accent">
              {filters.minArea === 0 ? 'Any' : `${filters.minArea.toLocaleString()}+ sq ft`}
            </span>
          </div>
          <input
            id="f-area"
            type="range"
            min="0"
            max="6000"
            step="100"
            value={filters.minArea}
            onChange={(e) => onChange({ minArea: Number(e.target.value) })}
            className="w-full accent-[#C85A32]"
          />
          <div className="flex justify-between text-[11px] text-[#828894]">
            <span>Any</span>
            <span>1,500</span>
            <span>3,500</span>
            <span>6,000+</span>
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="f-budget" className="text-xs font-bold text-ink">
              Max Monthly Budget
            </label>
            <span className="text-xs font-bold text-accent">
              {filters.maxBudget >= 700000 ? 'Any' : `≤ ${formatCurrency(filters.maxBudget)}`}
            </span>
          </div>
          <input
            id="f-budget"
            type="range"
            min="5000"
            max="700000"
            step="5000"
            value={filters.maxBudget}
            onChange={(e) => onChange({ maxBudget: Number(e.target.value) })}
            className="w-full accent-[#C85A32]"
          />
          <div className="flex justify-between text-[11px] text-[#828894]">
            <span>₹5k</span>
            <span>₹1.5L</span>
            <span>₹4L</span>
            <span>₹7L+</span>
          </div>
        </div>

        <div>
          <span className="mb-2 block text-xs font-bold text-ink">Amenities</span>
          <div className="grid gap-2 pb-1">
            {AMENITIES.map((amenity) => (
              <label
                key={amenity}
                className="flex cursor-pointer items-center gap-2 text-xs text-[#5A606B] hover:text-ink"
              >
                <input
                  type="checkbox"
                  checked={filters.amenities.includes(amenity)}
                  onChange={() => toggleAmenity(amenity)}
                  className="h-3.5 w-3.5 accent-[#C85A32]"
                />
                <span>{amenity}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
