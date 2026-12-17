'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

const FALLBACK_CONTACTS = [
  { id: 'c1', name: 'Kavya Nair', company: 'Foundry Collective India', job_title: 'Community & Space Director', role: 'owner', bio: 'Manages startup & growth suites across Bengaluru and Hyderabad.' },
  { id: 'c2', name: 'Sanket Rathod', company: 'TechnoSpark India', job_title: 'Head of Operations', role: 'user', bio: 'Scaling a 12-person product and engineering team.' }
];

export default function ConnectionsModal({ user, spaces, apiConnected, onClose }) {
  const [contacts, setContacts] = useState(FALLBACK_CONTACTS);
  const [requests, setRequests] = useState([]);
  const [targetName, setTargetName] = useState('Kavya Nair (Foundry Collective India)');
  const [spaceId, setSpaceId] = useState(spaces[0]?.id || '');
  const [requestKind, setRequestKind] = useState('meeting');
  const [meetingType, setMeetingType] = useState('Team Walkthrough & Tour');
  const [proposedDate, setProposedDate] = useState(new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0]);
  const [proposedTime, setProposedTime] = useState('11:00 AM');
  const [agenda, setAgenda] = useState('');
  const [requesterEmail, setRequesterEmail] = useState(user?.email || '');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!apiConnected) return;
    api.getDirectory().then((res) => {
      if (Array.isArray(res.contacts) && res.contacts.length > 0) setContacts(res.contacts);
    }).catch(() => {});
    if (user) {
      api.getConnections().then((res) => {
        if (Array.isArray(res.requests)) setRequests(res.requests);
      }).catch(() => {});
    }
  }, [apiConnected, user]);

  const handleSend = async (e) => {
    e.preventDefault();
    setMsg('');
    const payload = {
      requesterName: user?.name || 'Guest Team',
      requesterEmail: user?.email || requesterEmail,
      targetName,
      spaceId: spaceId || null,
      requestKind,
      meetingType,
      proposedDate,
      proposedTime,
      agenda
    };

    if (apiConnected) {
      try {
        const res = await api.createConnection(payload);
        setRequests((prev) => [res.request, ...prev]);
        setAgenda('');
        setMsg(`${requestKind === 'meeting' ? 'Meeting request' : 'Connection'} sent + Email notification dispatched.`);
        return;
      } catch (err) {
        setMsg(err.message);
        return;
      }
    }

    setRequests((prev) => [{ id: `local-${Date.now()}`, ...payload, status: 'pending' }, ...prev]);
    setAgenda('');
    setMsg('Request saved in preview mode.');
  };

  const handleAction = async (reqItem, status) => {
    if (apiConnected && user) {
      const res = await api.updateConnection(reqItem.id, { status });
      setRequests((prev) => prev.map((r) => (r.id === reqItem.id ? res.request : r)));
      return;
    }
    setRequests((prev) => prev.map((r) => (r.id === reqItem.id ? { ...r, status } : r)));
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-2 backdrop-blur-sm sm:p-4" role="dialog" aria-modal="true">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E2DFD7] px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-[#E4F4EE] px-2.5 py-0.5 text-xs font-bold text-emeraldBrand">
              Manager &amp; Team Network
            </span>
            <h2 className="mt-1 font-display text-lg font-bold text-ink sm:text-xl">
              Space Manager Connections &amp; Meeting Requests
            </h2>
          </div>
          <button type="button" onClick={onClose} className="h-8 w-8 shrink-0 rounded-full border border-[#E2DFD7] text-sm hover:bg-muted">✕</button>
        </div>

        <div className="grid gap-4 overflow-y-auto p-4 sm:gap-6 sm:p-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h3 className="mb-2.5 font-display text-sm font-bold text-ink">Send Connection / Meeting Request</h3>
            {msg && <div className="mb-3 rounded-lg bg-[#E4F4EE] px-3 py-2 text-xs font-semibold text-emeraldBrand">{msg}</div>}
            <form onSubmit={handleSend} className="space-y-3 rounded-xl border border-[#E2DFD7] bg-[#FAF9F5] p-4">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">Request Type</label>
                  <select value={requestKind} onChange={(e) => setRequestKind(e.target.value)} className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-2.5 py-1.5 text-xs">
                    <option value="meeting">Meeting Request</option>
                    <option value="connection">Team / Manager Connection</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Connect With</label>
                  <select value={targetName} onChange={(e) => setTargetName(e.target.value)} className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-2.5 py-1.5 text-xs">
                    {contacts.map((c) => (
                      <option key={c.id} value={`${c.name} (${c.company || c.role})`}>
                        {c.name} · {c.company || c.role}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Related Space</label>
                  <select value={spaceId} onChange={(e) => setSpaceId(e.target.value)} className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-2.5 py-1.5 text-xs">
                    {spaces.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Meeting Topic</label>
                  <input type="text" value={meetingType} onChange={(e) => setMeetingType(e.target.value)} className="w-full rounded-lg border border-[#CCC7BC] px-2.5 py-1.5 text-xs" />
                </div>
                {requestKind === 'meeting' && (
                  <>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Proposed Date</label>
                      <input type="date" value={proposedDate} onChange={(e) => setProposedDate(e.target.value)} className="w-full rounded-lg border border-[#CCC7BC] px-2.5 py-1.5 text-xs" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold">Time</label>
                      <input type="text" value={proposedTime} onChange={(e) => setProposedTime(e.target.value)} className="w-full rounded-lg border border-[#CCC7BC] px-2.5 py-1.5 text-xs" />
                    </div>
                  </>
                )}
                {!user && (
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold">Your Email</label>
                    <input type="email" required value={requesterEmail} onChange={(e) => setRequesterEmail(e.target.value)} placeholder="you@company.com" className="w-full rounded-lg border border-[#CCC7BC] px-2.5 py-1.5 text-xs" />
                  </div>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Agenda / Expectations</label>
                <textarea rows="2" required value={agenda} onChange={(e) => setAgenda(e.target.value)} placeholder="Discuss team seating, acoustic pods, or partnership..." className="w-full rounded-lg border border-[#CCC7BC] px-3 py-1.5 text-xs" />
              </div>
              <button type="submit" className="rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-white">
                Send Request
              </button>
            </form>
          </div>

          <div>
            <h3 className="mb-2.5 font-display text-sm font-bold text-ink">Active Connections &amp; Meetings ({requests.length})</h3>
            <div className="space-y-2.5">
              {requests.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#CCC7BC] p-6 text-center text-xs text-[#5A606B]">
                  No requests yet. Sign in or submit a meeting request to connect with a space manager.
                </div>
              ) : (
                requests.map((r) => (
                  <div key={r.id} className="rounded-xl border border-[#E2DFD7] p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="rounded-full bg-muted px-2 py-0.5 font-bold uppercase">{r.request_kind || r.requestKind} · {r.status}</span>
                      {r.proposed_date && <span className="text-[#5A606B]">{String(r.proposed_date).slice(0, 10)} {r.proposed_time}</span>}
                    </div>
                    <div className="mt-1 font-bold text-ink">{r.target_name || r.targetName}</div>
                    <p className="mt-0.5 text-[#5A606B]">{r.agenda}</p>
                    {r.status === 'pending' && user && (
                      <div className="mt-2 flex gap-2">
                        <button type="button" onClick={() => handleAction(r, 'accepted')} className="rounded bg-emeraldBrand px-2.5 py-1 text-[11px] font-semibold text-white">Accept</button>
                        <button type="button" onClick={() => handleAction(r, 'declined')} className="rounded border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-700">Decline</button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
