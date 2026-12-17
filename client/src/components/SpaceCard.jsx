'use client';

import { useState } from 'react';
import { formatCurrency, getCompanyImage, tierLabel } from '@/lib/constants';

export default function SpaceCard({
  space,
  isCompared,
  isSaved = false,
  viewMode = 'grid',
  priceMode = 'monthly',
  activeAmenities = [],
  onFilterAmenity,
  onToggleCompare,
  onToggleSave,
  onOpenDetail,
  onOpenBook
}) {
  const [imgError, setImgError] = useState(false);
  const match = space.match;
  const isTopMatch = match && match.score >= 82;
  const { bg } = space.palette || { bg: '#E7ECE8' };
  const availUnits = space.availableUnits ?? 3;
  const totalUnits = space.totalUnits ?? 5;
  const imageSrc = getCompanyImage(space);
  const perSeatPrice = Math.round(space.monthlyPrice / Math.max(1, space.personsMax));
  const isList = viewMode === 'list';

  return (
    <article
      className={`group flex overflow-hidden rounded-xl border bg-surface shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        isList ? 'flex-col md:flex-row' : 'flex-col'
      } ${
        isTopMatch ? 'border-emeraldBrand/50 ring-1 ring-emeraldBrand/20' : 'border-[#E2DFD7]'
      }`}
    >
      <div
        onClick={() => onOpenDetail(space)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenDetail(space);
          }
        }}
        aria-label={`View details for ${space.name}`}
        className={`relative flex cursor-pointer flex-col justify-between overflow-hidden p-3.5 ${
          isList ? 'aspect-[16/10] w-full md:aspect-auto md:w-72 md:shrink-0' : 'aspect-[16/10] w-full'
        }`}
        style={{ backgroundColor: bg }}
      >
        {!imgError && (
          <img
            src={imageSrc}
            alt={`${space.providerName || 'WorkAtlas'} — ${space.name}`}
            loading="lazy"
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            onError={() => setImgError(true)}
            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        )}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/55"
          aria-hidden="true"
        />
        <span className="pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-ink opacity-0 shadow-md transition duration-200 group-hover:opacity-100">
          View Details →
        </span>

        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-ink shadow-sm">
              {tierLabel(space.tier)}
            </span>
            <span className="rounded-full bg-ink/85 px-2 py-1 text-[11px] font-semibold text-white">
              ★ {space.rating.toFixed(1)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {match && (
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold shadow-sm ${
                  match.score >= 82
                    ? 'bg-[#E4F4EE] text-emeraldBrand'
                    : match.score >= 62
                      ? 'bg-[#FFF4DF] text-[#B26B00]'
                      : 'bg-[#F1F1F4] text-[#5A606B]'
                }`}
              >
                ✦ {match.score >= 82 ? 'Top Match' : match.score >= 62 ? 'Good Match' : 'Close Match'}
              </span>
            )}
            {onToggleSave && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(space.id);
                }}
                aria-label={isSaved ? 'Remove from shortlist' : 'Save to shortlist'}
                className={`grid h-7 w-7 place-items-center rounded-full text-xs shadow-sm transition ${
                  isSaved
                    ? 'bg-accent text-white'
                    : 'bg-white/90 text-ink hover:bg-white'
                }`}
              >
                {isSaved ? '♥' : '♡'}
              </button>
            )}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm ${
              availUnits === 0
                ? 'bg-[#5A606B]'
                : space.limited
                  ? 'bg-[#B26B00]/95'
                  : 'bg-emeraldBrand/95'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full bg-white ${
                availUnits > 0 ? 'animate-pulse' : ''
              }`}
            />
            {space.availability} ({availUnits}/{totalUnits})
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(space.id);
            }}
            className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
              isCompared
                ? 'border-ink bg-ink text-white'
                : 'border-ink/15 bg-white/90 text-[#5A606B] hover:text-ink'
            }`}
          >
            {isCompared ? '✓ Comparing' : '+ Compare'}
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-accent">
            {space.providerName || 'WorkAtlas Partner'} · {space.city || 'Bengaluru'}
          </div>
          <button
            type="button"
            onClick={() => onOpenDetail(space)}
            className="text-left font-display text-lg font-bold leading-snug text-ink transition hover:text-accent"
          >
            {space.name}
          </button>
          <p className="mt-0.5 text-xs text-[#5A606B]">
            {space.location} · {space.address}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-lg border border-[#E2DFD7] bg-[#FAF9F5] p-2.5">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[#828894]">Capacity</span>
            <span className="text-xs font-bold text-ink">
              {space.personsMin}–{space.personsMax} ppl
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[#828894]">Area Size</span>
            <span className="text-xs font-bold text-ink">
              {space.areaSqFt.toLocaleString()} sq ft
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[#828894]">Style</span>
            <span className="text-xs font-bold capitalize text-ink">{space.workStyle}</span>
          </div>
        </div>

        {match && (
          <div
            className={`rounded-lg border p-2.5 text-xs ${
              match.score >= 82
                ? 'border-emeraldBrand/20 bg-[#E4F4EE] text-[#134E3C]'
                : 'border-[#B26B00]/20 bg-[#FFF4DF] text-[#704400]'
            }`}
          >
            <strong>{match.score >= 82 ? 'Great Match for You' : match.score >= 62 ? 'Good Fit for Your Team' : 'Close Option'}</strong>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              {match.reasons.map((r, idx) => (
                <li key={idx}>{r}</li>
              ))}
              {match.tradeoffs.map((t, idx) => (
                <li key={`t-${idx}`}>Good to know: {t}</li>
              ))}
            </ul>
          </div>
        )}

        <p className="text-xs leading-relaxed text-[#5A606B]">{space.highlights}</p>

        <div className="flex flex-wrap gap-1.5">
          {space.amenities.slice(0, 4).map((a) => {
            const active = activeAmenities.includes(a);
            return (
              <button
                key={a}
                type="button"
                onClick={() => onFilterAmenity?.(a)}
                title={`Filter by ${a}`}
                className={`rounded px-2 py-0.5 text-[11px] transition ${
                  active
                    ? 'bg-accent font-semibold text-white'
                    : 'bg-muted text-[#5A606B] hover:bg-[#E2DFD7] hover:text-ink'
                }`}
              >
                {a}
              </button>
            );
          })}
          {space.amenities.length > 4 && (
            <button
              type="button"
              onClick={() => onOpenDetail(space)}
              className="rounded bg-muted px-2 py-0.5 text-[11px] text-[#5A606B] hover:text-ink"
            >
              +{space.amenities.length - 4} more
            </button>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#E2DFD7] pt-3">
          <div>
            {priceMode === 'daily' ? (
              <>
                <div className="font-display text-lg font-extrabold text-ink">
                  {formatCurrency(space.dayPassPrice)}
                  <span className="text-xs font-medium text-[#5A606B]">/day</span>
                </div>
                <div className="text-[11px] text-[#5A606B]">
                  {formatCurrency(space.monthlyPrice)}/mo · {formatCurrency(perSeatPrice)}/seat
                </div>
              </>
            ) : (
              <>
                <div className="font-display text-lg font-extrabold text-ink">
                  {formatCurrency(space.monthlyPrice)}
                  <span className="text-xs font-medium text-[#5A606B]">/mo</span>
                </div>
                <div className="text-[11px] text-[#5A606B]">
                  {formatCurrency(perSeatPrice)}/seat · {formatCurrency(space.dayPassPrice)}/day
                </div>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onOpenDetail(space)}
              className="rounded-lg border border-[#CCC7BC] bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:border-ink active:scale-95"
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => onOpenBook(space, 'tour')}
              className="rounded-lg border border-accent/40 bg-[#FBECE6] px-2.5 py-1.5 text-xs font-semibold text-accent transition hover:bg-accent hover:text-white active:scale-95"
            >
              Tour
            </button>
            <button
              type="button"
              onClick={() => onOpenBook(space, availUnits > 0 ? 'instant' : 'inquiry')}
              className="rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2C3038] active:scale-95"
            >
              {availUnits > 0 ? 'Request' : 'Inquire'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
