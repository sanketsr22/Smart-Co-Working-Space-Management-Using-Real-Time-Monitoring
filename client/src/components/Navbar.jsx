'use client';

export default function Navbar({
  segment,
  onSelectSegment,
  onOpenSmartMatch,
  onOpenConnections,
  onOpenCustomerCare,
  onOpenBookings,
  onOpenOwnerDashboard,
  onOpenAdmin,
  onOpenProfile,
  bookingsCount,
  alertsCount = 0,
  user,
  onOpenAuth,
  onLogout
}) {
  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'individual', label: 'Solo' },
    { id: 'startup', label: 'Startups' },
    { id: 'enterprise', label: 'Enterprise' }
  ];

  const isOwner = user && (user.role === 'owner' || user.role === 'provider' || user.role === 'admin');
  const isAdmin = user && user.role === 'admin';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DFD7] bg-[#F6F5F1]/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-[68px] w-full max-w-[1320px] items-center justify-between gap-2 px-4">
        <a href="#top" className="flex shrink-0 items-center gap-2 font-display text-lg text-ink sm:text-xl">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="9" height="9" rx="2" fill="currentColor" />
            <rect x="13" y="2" width="9" height="5" rx="1.5" fill="currentColor" opacity="0.45" />
            <rect x="13" y="9" width="9" height="13" rx="2" fill="#C85A32" />
            <rect x="2" y="13" width="9" height="9" rx="2" fill="currentColor" opacity="0.7" />
          </svg>
          <span>
            Work<strong>Atlas</strong>
          </span>
        </a>

        <nav className="hidden items-center gap-1 rounded-full bg-muted p-1 xl:flex" aria-label="Workspace tiers">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectSegment(tab.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                segment === tab.id ? 'bg-surface text-ink shadow-sm' : 'text-[#5A606B] hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenSmartMatch}
            className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#B04A25] sm:px-3 sm:py-2"
          >
            <span>✦</span>
            <span className="hidden sm:inline">Smart</span>
            <span>Match</span>
          </button>

          <button
            type="button"
            onClick={onOpenConnections}
            className="rounded-lg border border-[#CCC7BC] bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-ink sm:py-2"
          >
            Connections<span className="hidden sm:inline"> &amp; Meetings</span>
          </button>

          <button
            type="button"
            onClick={onOpenCustomerCare}
            className="rounded-lg border border-emeraldBrand/35 bg-[#E4F4EE] px-2.5 py-1.5 text-xs font-semibold text-[#134E3C] hover:border-emeraldBrand sm:py-2"
          >
            Care<span className="hidden md:inline"> Desk</span>
          </button>

          <button
            type="button"
            onClick={onOpenOwnerDashboard}
            className="rounded-lg border border-[#CCC7BC] bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-ink sm:py-2"
          >
            {isOwner ? (
              <>
                Owner<span className="hidden sm:inline"> Dashboard</span>
              </>
            ) : (
              <>
                Owner<span className="hidden sm:inline"> Portal</span>
              </>
            )}
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="rounded-lg border border-accent bg-[#FBECE6] px-2.5 py-2 text-xs font-bold text-accent hover:bg-accent hover:text-white"
            >
              Admin
            </button>
          )}

          <button
            type="button"
            onClick={onOpenBookings}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CCC7BC] bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-ink sm:py-2"
          >
            Bookings
            <span className="grid h-4 min-w-[18px] place-items-center rounded-full bg-muted px-1 text-[11px] font-bold">
              {bookingsCount}
            </span>
          </button>

          {user ? (
            <div className="flex items-center gap-1.5 rounded-lg border border-[#E2DFD7] bg-surface px-2 py-1 sm:px-2.5 sm:py-1.5">
              <button
                type="button"
                onClick={onOpenProfile}
                className="flex items-center gap-1.5 text-left hover:underline"
                title="View profile & Email/SMS notifications"
              >
                <div>
                  <div className="max-w-[96px] truncate text-xs font-bold text-ink sm:max-w-none">{user.name}</div>
                  <div className="text-[10px] uppercase text-[#5A606B]">
                    {user.role}<span className="hidden sm:inline"> · Profile</span>
                  </div>
                </div>
                {alertsCount > 0 && (
                  <span className="grid h-4 min-w-[16px] place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                    {alertsCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="rounded bg-muted px-2 py-1 text-[11px] font-semibold text-ink hover:bg-[#E2DFD7]"
              >
                Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-lg bg-ink px-3 py-2 text-xs font-semibold text-white hover:bg-[#2C3038]"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
      <div className="flex gap-1 overflow-x-auto border-t border-[#E2DFD7]/70 px-4 py-1.5 xl:hidden">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectSegment(tab.id)}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
              segment === tab.id ? 'bg-ink text-white' : 'bg-muted text-[#5A606B]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </header>
  );
}
