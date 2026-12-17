'use client';

import { useState } from 'react';
import { AMENITIES, CITIES, LOCATIONS, SEGMENT_CONTENT } from '@/lib/constants';

export default function SmartMatchModal({ initialProfile, segment = 'all', onClose, onSubmit }) {
  const segDefaults = (SEGMENT_CONTENT[segment] || SEGMENT_CONTENT.all).smartMatchDefaults;
  const [form, setForm] = useState({
    orgType: initialProfile?.orgType || segDefaults.orgType,
    city: initialProfile?.city || 'any',
    location: initialProfile?.location || 'any',
    persons: initialProfile?.persons || segDefaults.persons,
    area: initialProfile?.area || segDefaults.area,
    budget: initialProfile?.budget || segDefaults.budget,
    workStyle: initialProfile?.workStyle || segDefaults.workStyle,
    amenities: initialProfile?.amenities || [],
    expectations: {
      networkNeeds: initialProfile?.expectations?.networkNeeds || 'standard',
      accessHours: initialProfile?.expectations?.accessHours || 'standard'
    }
  });

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      persons: Number(form.persons),
      area: Number(form.area),
      budget: Number(form.budget)
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-2 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E2DFD7] px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-[#FBECE6] px-2.5 py-1 text-xs font-bold text-accent">
              ✦ Smart Match
            </span>
            <h2 className="mt-1.5 font-display text-lg font-bold text-ink sm:text-xl">
              Tell us what your team needs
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

        <form onSubmit={handleSubmit} className="overflow-y-auto p-4 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-ink">Who is this space for?</label>
              <select
                value={form.orgType}
                onChange={(e) => setForm({ ...form, orgType: e.target.value })}
                className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm"
              >
                <option value="individual">Solo / Freelancer</option>
                <option value="startup">Startup / Small Team</option>
                <option value="enterprise">Enterprise / Large Team</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ink">Preferred City</label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm"
              >
                <option value="any">Any City</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ink">Preferred Neighbourhood</label>
              <select
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm"
              >
                <option value="any">Any Neighbourhood (Show All)</option>
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ink">How many people?</label>
              <input
                type="number"
                min="1"
                max="150"
                required
                value={form.persons}
                onChange={(e) => setForm({ ...form, persons: e.target.value })}
                className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ink">Ideal Space Size (sq ft)</label>
              <input
                type="number"
                min="50"
                max="10000"
                step="50"
                required
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ink">Monthly Budget (₹)</label>
              <input
                type="number"
                min="5000"
                max="1000000"
                step="1000"
                required
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ink">How do you like to work?</label>
              <select
                value={form.workStyle}
                onChange={(e) => setForm({ ...form, workStyle: e.target.value })}
                className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm"
              >
                <option value="any">Balanced &amp; Flexible</option>
                <option value="focus">Quiet &amp; Deep Focus</option>
                <option value="collaborative">Open &amp; Collaborative</option>
                <option value="executive">Client-Ready &amp; Formal</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ink">Internet &amp; IT Setup</label>
              <select
                value={form.expectations.networkNeeds}
                onChange={(e) =>
                  setForm({
                    ...form,
                    expectations: { ...form.expectations, networkNeeds: e.target.value }
                  })
                }
                className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm"
              >
                <option value="standard">Fast Shared Wi-Fi</option>
                <option value="vlan">Private Network &amp; IT Support</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ink">Office Hours</label>
              <select
                value={form.expectations.accessHours}
                onChange={(e) =>
                  setForm({
                    ...form,
                    expectations: { ...form.expectations, accessHours: e.target.value }
                  })
                }
                className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm"
              >
                <option value="standard">Regular Daytime Hours</option>
                <option value="24/7">Anytime (24/7 Keycard)</option>
              </select>
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-xs font-bold text-ink">
              Perks you want included
            </label>
            <div className="grid gap-2 sm:grid-cols-3">
              {AMENITIES.map((amenity) => (
                <label
                  key={amenity}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#E2DFD7] bg-[#FAF9F5] px-2.5 py-2 text-xs text-ink"
                >
                  <input
                    type="checkbox"
                    checked={form.amenities.includes(amenity)}
                    onChange={() => toggleAmenity(amenity)}
                    className="accent-[#C85A32]"
                  />
                  <span>{amenity}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2.5 border-t border-[#E2DFD7] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#CCC7BC] px-4 py-2 text-sm font-semibold text-ink hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-[#B04A25]"
            >
              Show My Best Matches
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
