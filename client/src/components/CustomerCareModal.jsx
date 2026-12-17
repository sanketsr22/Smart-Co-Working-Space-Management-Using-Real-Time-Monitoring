'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

const CATEGORIES = [
  'Booking Support',
  'Wi-Fi / Technical',
  'Billing & Invoice',
  'Tour Reschedule',
  'General Feedback',
  'Complaint'
];

const FAQS = [
  {
    q: 'How fast do space owners confirm booking requests?',
    a: 'Most space owners review and reply within 30 to 60 minutes during business hours. You receive instant email and SMS notifications on approval.'
  },
  {
    q: 'Can I cancel or reschedule a confirmed workspace booking?',
    a: 'Yes. Open Bookings in the top bar to cancel a request anytime, or raise a Tour Reschedule ticket here for same-day slot changes.'
  },
  {
    q: 'How do GST invoices and monthly flex agreements work?',
    a: 'All workspace invoices include Indian GST breakdowns. Monthly plans support 30-day cancellation notice, with 8% and 15% savings on 6-month and 12-month terms.'
  },
  {
    q: 'Who helps if we need custom Wi-Fi VLAN or extra monitors?',
    a: 'Raise a Wi-Fi / Technical care ticket or message the Space Manager from Connections & Meetings before move-in day.'
  }
];

function ticketBadge(status) {
  if (status === 'resolved') return 'bg-[#E4F4EE] text-emeraldBrand';
  if (status === 'in_progress') return 'bg-[#FFF4DF] text-[#B26B00]';
  return 'bg-[#FBECE6] text-accent';
}

export default function CustomerCareModal({ user, spaces = [], apiConnected, initialSpaceId = '', onClose }) {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [spaceId, setSpaceId] = useState(initialSpaceId || '');
  const [category, setCategory] = useState('Booking Support');
  const [priority, setPriority] = useState('normal');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [tickets, setTickets] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user && apiConnected) {
      api.getMySupportTickets().then((res) => {
        if (Array.isArray(res.tickets)) setTickets(res.tickets);
      }).catch(() => {});
    } else {
      try {
        const local = JSON.parse(localStorage.getItem('workatlas_support_tickets') || '[]');
        if (Array.isArray(local)) setTickets(local);
      } catch {
        // ignore
      }
    }
  }, [user, apiConnected]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    setSubmitting(true);

    try {
      if (apiConnected) {
        const res = await api.createSupportTicket({
          spaceId: spaceId || null,
          name,
          email,
          phone,
          category,
          priority,
          subject,
          message
        });
        setTickets((prev) => [res.ticket, ...prev]);
        setStatusMsg(`Ticket ${res.ticket.ticketRef} created! Our Customer Care team will reply within 15 minutes via Email/SMS.`);
      } else {
        const sp = spaces.find((s) => s.id === spaceId);
        const localTicket = {
          id: `cc-${Date.now()}`,
          ticketRef: 'CC-' + Math.random().toString(36).substring(2, 7).toUpperCase(),
          spaceId: spaceId || null,
          spaceName: sp?.name || null,
          name,
          email,
          phone,
          category,
          priority,
          subject,
          message,
          status: 'open',
          createdAt: new Date().toISOString()
        };
        const next = [localTicket, ...tickets];
        setTickets(next);
        localStorage.setItem('workatlas_support_tickets', JSON.stringify(next));
        setStatusMsg(`Ticket ${localTicket.ticketRef} logged! Support team notified.`);
      }
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err.message || 'Could not submit customer care request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-2 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E2DFD7] px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-[#E4F4EE] px-2.5 py-0.5 text-xs font-bold text-emeraldBrand">
              24/7 Customer Care Desk
            </span>
            <h2 className="mt-1 font-display text-lg font-bold text-ink sm:text-xl">
              Customer Support, Issue Resolution &amp; Service Care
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

        <div className="grid gap-5 overflow-y-auto p-4 sm:p-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="mb-4 grid grid-cols-1 gap-2 rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-3.5 text-xs sm:grid-cols-3">
              <div>
                <span className="block text-[10px] font-bold uppercase text-[#828894]">Care Helpline</span>
                <strong className="text-ink">+91 80 4568 2900</strong>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase text-[#828894]">Support Email</span>
                <strong className="text-ink">care@workatlas.in</strong>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase text-[#828894]">Avg Response</span>
                <strong className="text-emeraldBrand">Under 15 mins</strong>
              </div>
            </div>

            <h3 className="mb-2 font-display text-sm font-bold text-ink">Raise a Customer Care Ticket</h3>

            {statusMsg && (
              <div className="mb-3 rounded-lg border border-emeraldBrand/25 bg-[#E4F4EE] px-3 py-2 text-xs font-semibold text-[#134E3C]">
                {statusMsg}
              </div>
            )}
            {errorMsg && (
              <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-4">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Your Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sanket Rathod"
                    className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Phone (for SMS updates)</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98201 11001"
                    className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-1.5 text-xs"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Workspace (Optional)</label>
                  <select
                    value={spaceId}
                    onChange={(e) => setSpaceId(e.target.value)}
                    className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-1.5 text-xs"
                  >
                    <option value="">General Platform Support</option>
                    {spaces.map((s) => (
                      <option key={s.id} value={s.id}>{s.name} ({s.city})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-1.5 text-xs"
                  >
                    <option value="normal">Normal (Standard Queue)</option>
                    <option value="urgent">Urgent (Move-in / Live Issue)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-ink">Subject</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Need GST invoice copy or Wi-Fi check before move-in"
                  className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-1.5 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-ink">How can we help?</label>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details so our Customer Care team can resolve this quickly..."
                  className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-1.5 text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-accent py-2 text-xs font-bold text-white transition hover:bg-[#B04A25] disabled:opacity-60"
              >
                {submitting ? 'Sending to Customer Care...' : 'Submit Customer Care Request'}
              </button>
            </form>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="mb-2 font-display text-sm font-bold text-ink">Quick Help &amp; FAQs</h3>
              <div className="space-y-2">
                {FAQS.map((item, idx) => (
                  <div key={item.q} className="rounded-xl border border-[#E2DFD7] bg-[#FAF9F5]">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-bold text-ink"
                    >
                      <span>{item.q}</span>
                      <span className="shrink-0 text-accent">{openFaq === idx ? '−' : '+'}</span>
                    </button>
                    {openFaq === idx && (
                      <div className="border-t border-[#E2DFD7] px-3.5 py-2.5 text-xs leading-relaxed text-[#5A606B]">
                        {item.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 font-display text-sm font-bold text-ink">
                Your Support Tickets ({tickets.length})
              </h3>
              {tickets.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#CCC7BC] p-5 text-center text-xs text-[#5A606B]">
                  No support tickets yet. Send a request on the left anytime.
                </div>
              ) : (
                <div className="max-h-[260px] space-y-2 overflow-y-auto pr-1">
                  {tickets.map((t) => (
                    <div key={t.id || t.ticketRef} className="rounded-xl border border-[#E2DFD7] p-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <strong className="text-ink">{t.ticketRef} · {t.category}</strong>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${ticketBadge(t.status)}`}>
                          {t.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="mt-1 font-semibold text-ink">{t.subject}</div>
                      {t.spaceName && <div className="text-[11px] text-[#5A606B]">Space: {t.spaceName}</div>}
                      <p className="mt-1 text-[11px] text-[#5A606B]">{t.message}</p>
                      {t.resolutionNote && (
                        <div className="mt-1.5 rounded bg-[#E4F4EE] px-2.5 py-1.5 text-[11px] font-semibold text-[#134E3C]">
                          Care Reply: {t.resolutionNote}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
