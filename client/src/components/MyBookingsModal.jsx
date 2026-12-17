'use client';

import { formatCurrency } from '@/lib/constants';

function statusBadge(b) {
  if (b.status === 'pending') {
    return { cls: 'bg-[#FFF4DF] text-[#B26B00]', label: 'Pending Owner Review' };
  }
  if (b.status === 'confirmed') {
    return { cls: 'bg-[#E4F4EE] text-emeraldBrand', label: 'Approved & Confirmed' };
  }
  if (b.status === 'completed') {
    return { cls: 'bg-ink text-white', label: 'Booking Completed ✓' };
  }
  if (b.status === 'declined') {
    return { cls: 'bg-red-50 text-red-700', label: 'Rejected by Owner' };
  }
  return { cls: 'bg-muted text-[#5A606B]', label: 'Cancelled' };
}

export default function MyBookingsModal({ bookings, inquiries = [], onComplete, onCancel, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-2 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E2DFD7] px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-ink sm:text-xl">
              My Booking Requests &amp; Confirmations
            </h2>
            <p className="mt-0.5 text-xs text-[#5A606B]">
              Track owner approvals, Email/SMS updates, and complete your workspace booking.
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
          {bookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#CCC7BC] p-9 text-center">
              <h3 className="font-display text-base font-bold text-ink">
                No booking requests yet
              </h3>
              <p className="mt-1 text-sm text-[#5A606B]">
                Select a workspace, view details, and send a booking request or inquiry to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => {
                const badge = statusBadge(b);
                return (
                  <div key={b.id || b.refId} className="rounded-xl border border-[#E2DFD7] p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="mb-1 flex items-center gap-2">
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.cls}`}>
                            {badge.label}
                          </span>
                          <strong className="text-xs text-[#5A606B]">{b.refId}</strong>
                        </div>
                        <h3 className="font-display text-base font-bold text-ink">{b.spaceName}</h3>
                        <p className="text-xs text-[#5A606B]">
                          {b.providerName ? `${b.providerName} · ` : ''}
                          {b.location} · {String(b.startDate).slice(0, 10)} · {b.bookingTime || b.tourTime || 'Full Day'} · {b.headcount} people
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {b.totalDue > 0 ? (
                          <strong className="text-sm text-ink">{formatCurrency(b.totalDue)}</strong>
                        ) : (
                          <span className="text-xs font-bold text-emeraldBrand">{b.type}</span>
                        )}
                        {b.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => onComplete(b)}
                            className="rounded-lg bg-emeraldBrand px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#145541]"
                          >
                            Complete Booking
                          </button>
                        )}
                        {(b.status === 'pending' || b.status === 'confirmed') && (
                          <button
                            type="button"
                            onClick={() => onCancel(b)}
                            className="rounded-lg border border-[#CCC7BC] px-3 py-1.5 text-xs font-semibold text-ink hover:border-ink"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>

                    {b.expectations && Object.keys(b.expectations).length > 0 && (
                      <div className="mt-3 rounded-lg bg-[#FAF9F5] p-2.5 text-xs text-[#5A606B]">
                        <strong className="text-ink">Your Expectations:</strong>{' '}
                        {[
                          b.expectations.layoutPreference,
                          b.expectations.networkNeeds,
                          b.expectations.accessHours
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                        {b.expectations.customNotes &&
                          b.expectations.customNotes !== 'None specified' && (
                            <div className="mt-1 italic">“{b.expectations.customNotes}”</div>
                          )}
                      </div>
                    )}

                    {b.providerResponse && (
                      <div className="mt-2 rounded-lg border border-emeraldBrand/20 bg-[#E4F4EE] p-2.5 text-xs text-[#134E3C]">
                        <strong>Owner Update:</strong> {b.providerResponse}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {inquiries.length > 0 && (
            <div className="mt-5 space-y-2.5 border-t border-[#E2DFD7] pt-4">
              <h3 className="font-display text-sm font-bold text-ink">
                My Inquiries ({inquiries.length})
              </h3>
              {inquiries.map((inq) => (
                <div key={inq.id || inq.refId} className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3.5 text-xs">
                  <div className="flex justify-between">
                    <span className="rounded-full bg-muted px-2 py-0.5 font-bold uppercase text-ink">
                      {inq.refId} · {inq.status}
                    </span>
                    <span className="text-[#5A606B]">{inq.spaceName}</span>
                  </div>
                  <p className="mt-1.5 text-ink">{inq.message}</p>
                  {inq.ownerReply && (
                    <div className="mt-2 rounded-lg bg-[#E4F4EE] p-2 text-[#134E3C]">
                      <strong>Owner Reply:</strong> {inq.ownerReply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
