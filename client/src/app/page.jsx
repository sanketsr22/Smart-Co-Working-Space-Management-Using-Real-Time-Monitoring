'use client';

import { useEffect, useMemo, useState } from 'react';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import FilterSidebar from '@/components/FilterSidebar';
import SpaceCard from '@/components/SpaceCard';
import SmartMatchModal from '@/components/SmartMatchModal';
import SpaceDetailModal from '@/components/SpaceDetailModal';
import CompareModal from '@/components/CompareModal';
import BookingModal from '@/components/BookingModal';
import AuthModal from '@/components/AuthModal';
import MyBookingsModal from '@/components/MyBookingsModal';
import ProviderPortalModal from '@/components/ProviderPortalModal';
import ProfileModal from '@/components/ProfileModal';
import ConnectionsModal from '@/components/ConnectionsModal';
import AdminModal from '@/components/AdminModal';
import CustomerCareModal from '@/components/CustomerCareModal';
import PlatformKpis from '@/components/PlatformKpis';
import { api, getApiBase, getToken, setToken } from '@/lib/api';
import { FALLBACK_SPACES } from '@/lib/fallbackSpaces';
import { computeSmartMatchClient } from '@/lib/smartMatch';
import { CITIES, SEGMENT_CONTENT, formatCurrency, getCompanyImage, tierLabel } from '@/lib/constants';

const DEFAULT_KPIS = {
  registeredUsers: 3,
  searchToBookingConversionRate: 25.0,
  totalSearches: 12,
  activeBookings: 3,
  avgMatchAccuracyScore: 90.2,
  matchRuns: 6,
  bookingCompletionRate: 66.7,
  completedBookings: 2,
  totalBookings: 3,
  userSatisfactionScore: 4.84,
  userSatisfactionPct: 96.8,
  reviewCount: 50
};

const DEFAULT_FILTERS = {
  search: '',
  city: 'all',
  segment: 'all',
  location: 'all',
  provider: 'all',
  onlyAvailable: false,
  persons: 0,
  minArea: 0,
  maxBudget: 700000,
  amenities: []
};

export default function HomePage() {
  const [spaces, setSpaces] = useState(FALLBACK_SPACES);
  const [apiConnected, setApiConnected] = useState(false);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState('recommended');
  const [smartMatchProfile, setSmartMatchProfile] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [onlySaved, setOnlySaved] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [priceMode, setPriceMode] = useState('monthly');
  const [quickTopRated, setQuickTopRated] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [providerBookings, setProviderBookings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [providerInquiries, setProviderInquiries] = useState([]);
  const [localNotifications, setLocalNotifications] = useState([]);
  const [latestNotification, setLatestNotification] = useState(null);
  const [hasFiltered, setHasFiltered] = useState(false);
  const [hasViewedDetails, setHasViewedDetails] = useState(false);

  const [showSmartMatch, setShowSmartMatch] = useState(false);
  const [detailSpace, setDetailSpace] = useState(null);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [bookingState, setBookingState] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showBookingsModal, setShowBookingsModal] = useState(false);
  const [showProviderPortal, setShowProviderPortal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showConnectionsModal, setShowConnectionsModal] = useState(false);
  const [showCustomerCare, setShowCustomerCare] = useState(false);
  const [careSpaceId, setCareSpaceId] = useState('');
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [authNotice, setAuthNotice] = useState('');
  const [pendingBookingIntent, setPendingBookingIntent] = useState(null);
  const [pendingDetailSpace, setPendingDetailSpace] = useState(null);
  const [pendingFilterPatch, setPendingFilterPatch] = useState(null);
  const [toast, setToast] = useState('');
  const [kpis, setKpis] = useState(DEFAULT_KPIS);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const refreshKpis = async () => {
    try {
      const res = await api.getKpis();
      if (res?.kpis) setKpis(res.kpis);
    } catch {
      // keep existing KPI snapshot
    }
  };

  const refreshSpaces = async () => {
    try {
      const res = await api.getSpaces();
      if (Array.isArray(res.spaces)) {
        setSpaces(res.spaces);
        setApiConnected(true);
      }
    } catch {
      setApiConnected(false);
    }
  };

  useEffect(() => {
    let active = true;
    let eventSource = null;

    async function bootstrap() {
      try {
        const [res, kpiRes] = await Promise.all([
          api.getSpaces(),
          api.getKpis().catch(() => null)
        ]);
        if (active && kpiRes?.kpis) {
          setKpis(kpiRes.kpis);
        }
        if (active && Array.isArray(res.spaces) && res.spaces.length > 0) {
          setSpaces(res.spaces);
          setApiConnected(true);

          // Real-time SSE availability subscription
          eventSource = new EventSource(`${getApiBase()}/api/spaces/stream`);
          eventSource.addEventListener('availability', (ev) => {
            const data = JSON.parse(ev.data);
            setSpaces((prev) =>
              prev.map((s) => (s.id === data.spaceId ? { ...s, ...data } : s))
            );
          });
          eventSource.addEventListener('space_created', (ev) => {
            const created = JSON.parse(ev.data);
            setSpaces((prev) => (prev.some((s) => s.id === created.id) ? prev : [created, ...prev]));
          });
          eventSource.addEventListener('booking_created', (ev) => {
            const created = JSON.parse(ev.data);
            setProviderBookings((prev) => (prev.some((b) => b.refId === created.refId) ? prev : [created, ...prev]));
          });
          eventSource.addEventListener('booking_status', (ev) => {
            const updated = JSON.parse(ev.data);
            setBookings((prev) => prev.map((b) => (b.refId === updated.refId ? { ...b, ...updated } : b)));
            setProviderBookings((prev) => prev.map((b) => (b.refId === updated.refId ? { ...b, ...updated } : b)));
            setLatestNotification({
              title: `Booking Update: ${updated.refId} is ${updated.status.toUpperCase()}`,
              body: updated.providerResponse || `Space owner updated your request (${updated.spaceName || 'Workspace'}). Email & SMS sent.`,
              status: updated.status
            });
          });
        }
      } catch {
        if (active) setApiConnected(false);
      }

      if (getToken()) {
        if (!active) return;
        try {
          if (getToken() === 'local-preview-jwt') {
            const savedBookings = localStorage.getItem('workatlas_local_bookings');
            if (savedBookings) setBookings(JSON.parse(savedBookings));
            const savedNotifs = localStorage.getItem('workatlas_local_notifs');
            if (savedNotifs) setLocalNotifications(JSON.parse(savedNotifs));
            return;
          }
          const me = await api.getMe();
          if (active && me.user) {
            setUser(me.user);
            if (me.user.saved_preferences?.persons) {
              setSmartMatchProfile(me.user.saved_preferences);
            }
            const mine = await api.getMyBookings();
            if (active && Array.isArray(mine.bookings)) setBookings(mine.bookings);
            const myInq = await api.getMyInquiries().catch(() => ({}));
            if (active && Array.isArray(myInq.inquiries)) setInquiries(myInq.inquiries);
            if (me.user.role === 'owner' || me.user.role === 'provider' || me.user.role === 'admin') {
              const prov = await api.getProviderBookings();
              if (active && Array.isArray(prov.bookings)) setProviderBookings(prov.bookings);
              const provInq = await api.getProviderInquiries().catch(() => ({}));
              if (active && Array.isArray(provInq.inquiries)) setProviderInquiries(provInq.inquiries);
            }
          }
        } catch {
          setToken(null);
        }
      } else {
        try {
          const savedBookings = localStorage.getItem('workatlas_local_bookings');
          if (savedBookings && active) setBookings(JSON.parse(savedBookings));
          const savedNotifs = localStorage.getItem('workatlas_local_notifs');
          if (savedNotifs && active) setLocalNotifications(JSON.parse(savedNotifs));
          const savedProfile = localStorage.getItem('workatlas_match_profile');
          if (savedProfile && active) setSmartMatchProfile(JSON.parse(savedProfile));
        } catch {
          // ignore
        }
      }
      try {
        const shortlistRaw = localStorage.getItem('workatlas_saved_spaces');
        if (shortlistRaw && active) setSavedIds(JSON.parse(shortlistRaw));
      } catch {
        // ignore
      }
    }

    bootstrap();
    return () => {
      active = false;
      if (eventSource) eventSource.close();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 520);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (bookingState) setBookingState(null);
      else if (detailSpace) setDetailSpace(null);
      else if (showSmartMatch) setShowSmartMatch(false);
      else if (showCompareModal) setShowCompareModal(false);
      else if (showAuthModal) setShowAuthModal(false);
      else if (showBookingsModal) setShowBookingsModal(false);
      else if (showProviderPortal) setShowProviderPortal(false);
      else if (showProfileModal) setShowProfileModal(false);
      else if (showConnectionsModal) setShowConnectionsModal(false);
      else if (showCustomerCare) setShowCustomerCare(false);
      else if (showAdminModal) setShowAdminModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    bookingState,
    detailSpace,
    showSmartMatch,
    showCompareModal,
    showAuthModal,
    showBookingsModal,
    showProviderPortal,
    showProfileModal,
    showConnectionsModal,
    showCustomerCare,
    showAdminModal
  ]);

  const providers = useMemo(
    () => Array.from(new Set(spaces.map((s) => s.providerName).filter(Boolean))).sort(),
    [spaces]
  );

  const requireStep2Login = (noticeText) => {
    setAuthNotice(noticeText || 'Please sign in or create an account to search and book workspaces.');
    setShowAuthModal(true);
  };

  const updateFilters = (patch) => {
    if (!user) {
      setPendingFilterPatch(patch);
      requireStep2Login('Please sign in or register to search and filter workspaces.');
      return;
    }
    setHasFiltered(true);
    setFilters((prev) => ({ ...prev, ...patch }));
  };
  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setQuickTopRated(false);
    setOnlySaved(false);
  };

  const toggleAmenityFilter = (amenity) => {
    const exists = filters.amenities.includes(amenity);
    const next = exists
      ? filters.amenities.filter((a) => a !== amenity)
      : [...filters.amenities, amenity];
    updateFilters({ amenities: next });
  };

  const pushLocalAlert = (recipient, phone, event_type, subject, message) => {
    const entries = [
      { id: `n-email-${Date.now()}`, channel: 'email', recipient, event_type, subject, message }
    ];
    if (phone) {
      entries.push({ id: `n-sms-${Date.now() + 1}`, channel: 'sms', recipient: phone, event_type, subject: null, message });
    }
    setLocalNotifications((prev) => {
      const next = [...entries, ...prev].slice(0, 40);
      try {
        localStorage.setItem('workatlas_local_notifs', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleQuickSearch = ({ search, persons, maxBudget }) => {
    const patch = {
      search,
      persons: persons > 0 ? Math.min(100, persons) : filters.persons,
      maxBudget: maxBudget < 700000 ? Math.max(5000, maxBudget) : filters.maxBudget
    };
    if (!user) {
      setPendingFilterPatch(patch);
      requireStep2Login('Please sign in or register to search workspaces.');
      return;
    }
    setHasFiltered(true);
    setFilters((prev) => ({ ...prev, ...patch }));
    if (apiConnected) {
      api.logSearch({
        searchQuery: patch.search ?? filters.search,
        city: patch.city ?? filters.city,
        tier: patch.segment ?? filters.segment,
        persons: patch.persons ?? filters.persons,
        maxBudget: patch.maxBudget ?? filters.maxBudget,
        resultsCount: spaces.length
      }).then((res) => { if (res?.kpis) setKpis(res.kpis); }).catch(() => {});
    }
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRunSmartMatch = async (profile) => {
    if (!user) {
      requireStep2Login('Please sign in or register to get Smart Match recommendations.');
      return;
    }
    setHasFiltered(true);
    setSmartMatchProfile(profile);
    setFilters(DEFAULT_FILTERS);
    setSortBy('recommended');
    setShowSmartMatch(false);
    try {
      localStorage.setItem('workatlas_match_profile', JSON.stringify(profile));
    } catch {
      // ignore
    }

    if (apiConnected) {
      refreshKpis();
      try {
        const res = await api.smartMatchSpaces(profile);
        if (Array.isArray(res.spaces)) setSpaces(res.spaces);
        if (user) await api.savePreferences(profile).catch(() => {});
        await refreshKpis();
      } catch {
        // fallback active
      }
    }
    notify('Spaces sorted by best match for your team!');
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  const visibleSpaces = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const withMatch = spaces.map((space) => ({
      ...space,
      match: smartMatchProfile ? space.match || computeSmartMatchClient(space, smartMatchProfile) : null
    }));

    const filtered = withMatch.filter((space) => {
      if (filters.city !== 'all' && space.city !== filters.city) return false;
      if (filters.segment !== 'all' && space.tier !== filters.segment) return false;
      if (filters.location !== 'all' && space.location !== filters.location) return false;
      if (filters.provider !== 'all' && space.providerName !== filters.provider) return false;
      if (filters.onlyAvailable && (space.availableUnits ?? 1) <= 0) return false;
      if (quickTopRated && Number(space.rating) < 4.9) return false;
      if (onlySaved && !savedIds.includes(space.id)) return false;
      if (filters.persons > 0 && space.personsMax < filters.persons) return false;
      if (filters.minArea > 0 && space.areaSqFt < filters.minArea) return false;
      if (filters.maxBudget < 700000 && space.monthlyPrice > filters.maxBudget) return false;
      if (filters.amenities.length > 0 && !filters.amenities.every((a) => space.amenities.includes(a))) return false;
      if (q) {
        const hay = `${space.name} ${space.providerName || ''} ${space.city || ''} ${space.location} ${space.address} ${space.highlights} ${space.tier}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'recommended') {
        if (smartMatchProfile) return (b.match?.score || 0) - (a.match?.score || 0);
        return b.rating - a.rating;
      }
      if (sortBy === 'price-asc') return a.monthlyPrice - b.monthlyPrice;
      if (sortBy === 'price-desc') return b.monthlyPrice - a.monthlyPrice;
      if (sortBy === 'area-desc') return b.areaSqFt - a.areaSqFt;
      if (sortBy === 'capacity-desc') return b.personsMax - a.personsMax;
      if (sortBy === 'rating-desc') return b.rating - a.rating;
      return 0;
    });

    return filtered;
  }, [spaces, filters, sortBy, smartMatchProfile, onlySaved, savedIds, quickTopRated]);

  const toggleSave = (spaceId) => {
    setSavedIds((prev) => {
      const next = prev.includes(spaceId) ? prev.filter((id) => id !== spaceId) : [...prev, spaceId];
      try {
        localStorage.setItem('workatlas_saved_spaces', JSON.stringify(next));
      } catch {
        // ignore
      }
      notify(prev.includes(spaceId) ? 'Removed from shortlist.' : 'Saved to shortlist.');
      return next;
    });
  };

  const toggleCompare = (spaceId) => {
    setCompareIds((prev) => {
      if (prev.includes(spaceId)) return prev.filter((id) => id !== spaceId);
      if (prev.length >= 3) {
        notify('You can compare up to 3 spaces side-by-side.');
        return prev;
      }
      return [...prev, spaceId];
    });
  };

  const shortlistedSpaces = useMemo(
    () =>
      savedIds
        .map((id) => spaces.find((s) => s.id === id))
        .filter(Boolean),
    [savedIds, spaces]
  );

  const shortlistedCompanies = useMemo(
    () => Array.from(new Set(shortlistedSpaces.map((s) => s.providerName).filter(Boolean))),
    [shortlistedSpaces]
  );

  const comparedSpaces = useMemo(
    () =>
      compareIds
        .map((id) => {
          const found = spaces.find((s) => s.id === id);
          if (!found) return null;
          return {
            ...found,
            match: smartMatchProfile ? found.match || computeSmartMatchClient(found, smartMatchProfile) : null
          };
        })
        .filter(Boolean),
    [compareIds, spaces, smartMatchProfile]
  );

  const handleOpenDetail = async (space) => {
    if (!user) {
      setPendingDetailSpace(space);
      requireStep2Login('Please sign in or register to view full workspace details & availability.');
      return;
    }
    setHasViewedDetails(true);
    setDetailSpace({
      ...space,
      match: smartMatchProfile ? space.match || computeSmartMatchClient(space, smartMatchProfile) : null
    });
    if (apiConnected) {
      refreshKpis();
      try {
        const res = await api.getSpaceDetail(space.id);
        if (res.space) {
          setDetailSpace({
            ...res.space,
            match: smartMatchProfile ? computeSmartMatchClient(res.space, smartMatchProfile) : null
          });
        }
      } catch {
        // keep local detail
      }
    }
  };

  const applyLocalAvailabilityDelta = (spaceId, delta) => {
    setSpaces((prev) =>
      prev.map((s) => {
        if (s.id !== spaceId) return s;
        const total = s.totalUnits ?? 5;
        const nextAvail = Math.min(total, Math.max(0, (s.availableUnits ?? 3) + delta));
        const nextUtil = Math.round(((total - nextAvail) / Math.max(1, total)) * 100);
        const nextLabel = nextAvail === 0 ? 'Waitlist Only' : nextAvail <= 2 ? `${nextAvail} ${nextAvail === 1 ? 'Unit' : 'Units'} Left` : `${nextAvail} Units Open`;
        return { ...s, availableUnits: nextAvail, utilizationPct: nextUtil, availability: nextLabel, limited: nextAvail <= 2 };
      })
    );
  };

  const handleRequestBooking = (space, mode = 'instant') => {
    if (!user) {
      setPendingBookingIntent({ space, mode });
      setAuthNotice('Please sign in or create an account to send a booking request.');
      setShowAuthModal(true);
      return;
    }
    setBookingState({ space, mode });
  };

  const handleConfirmBooking = async (payload) => {
    if (apiConnected) {
      if (payload.type === 'inquiry') {
        const res = await api.createInquiry({
          spaceId: payload.spaceId,
          contactName: payload.contactName,
          contactEmail: payload.contactEmail,
          contactPhone: payload.contactPhone,
          company: payload.company,
          teamSize: payload.headcount,
          preferredDate: payload.startDate,
          preferredTime: payload.bookingTime,
          expectations: payload.expectations,
          message: payload.notes || 'Workspace inquiry'
        });
        const inq = res.inquiry;
        setInquiries((prev) => [inq, ...prev]);
        return {
          ...inq,
          type: 'inquiry',
          headcount: inq.teamSize,
          startDate: inq.preferredDate || payload.startDate,
          totalDue: 0
        };
      }
      const res = await api.createBooking(payload);
      setBookings((prev) => [res.booking, ...prev]);
      refreshKpis();
      return res.booking;
    }

    const localRecord = {
      id: `local-${Date.now()}`,
      refId: (payload.type === 'inquiry' ? 'INQ-' : 'WA-') + Math.random().toString(36).substring(2, 7).toUpperCase(),
      ...payload,
      status: payload.type === 'inquiry' ? 'open' : 'pending'
    };
    if (payload.type === 'inquiry') {
      setInquiries((prev) => [localRecord, ...prev]);
      return localRecord;
    }
    const next = [localRecord, ...bookings];
    setBookings(next);
    pushLocalAlert(
      payload.contactEmail,
      payload.contactPhone,
      'booking_request_submitted',
      `WorkAtlas Request Submitted (${localRecord.refId})`,
      `Your ${payload.type} request for ${payload.spaceName} is pending owner review.`
    );
    try {
      localStorage.setItem('workatlas_local_bookings', JSON.stringify(next));
    } catch {
      // ignore
    }
    return localRecord;
  };

  const handleCompleteBooking = async (booking) => {
    await handleUpdateBookingStatus(booking, 'completed');
  };

  const handleCancelBooking = async (booking) => {
    if (apiConnected && user) {
      try {
        await api.cancelBooking(booking.id);
        setBookings((prev) => prev.map((b) => (b.id === booking.id ? { ...b, status: 'cancelled' } : b)));
        if (booking.status === 'confirmed' && (booking.type === 'instant' || booking.type === 'booking')) {
          applyLocalAvailabilityDelta(booking.spaceId, 1);
        }
        notify(`Cancelled ${booking.refId} (Email/SMS sent).`);
        refreshKpis();
        return;
      } catch (err) {
        notify(err.message);
        return;
      }
    }
    const next = bookings.map((b) => (b.refId === booking.refId ? { ...b, status: 'cancelled' } : b));
    setBookings(next);
    if (booking.status === 'confirmed' && (booking.type === 'instant' || booking.type === 'booking')) {
      applyLocalAvailabilityDelta(booking.spaceId, 1);
    }
    notify(`Cancelled ${booking.refId}`);
  };

  const handleUpdateAvailability = async (spaceId, availableUnits, totalUnits) => {
    if (apiConnected && user && (user.role === 'owner' || user.role === 'provider' || user.role === 'admin')) {
      try {
        const res = await api.updateSpaceAvailability(spaceId, { availableUnits, totalUnits });
        setSpaces((prev) => prev.map((s) => (s.id === spaceId ? { ...s, ...res.space } : s)));
        notify('Live availability updated.');
        return;
      } catch (err) {
        notify(err.message);
        return;
      }
    }
    applyLocalAvailabilityDelta(spaceId, availableUnits - (spaces.find((s) => s.id === spaceId)?.availableUnits ?? 3));
    notify('Updated real-time availability (preview).');
  };

  const handleCreateSpace = async (payload) => {
    if (apiConnected && user && (user.role === 'owner' || user.role === 'provider' || user.role === 'admin')) {
      const res = await api.createSpace(payload);
      setSpaces((prev) => [res.space, ...prev]);
      notify(`Published ${res.space.name}!`);
      return;
    }
    const previewSpace = {
      ...payload,
      id: `custom-${Date.now()}`,
      dayPassPrice: Math.round(payload.monthlyPrice / 14),
      availableUnits: payload.totalUnits,
      utilizationPct: 0,
      rating: 5.0,
      reviewCount: 0,
      availability: `${payload.totalUnits} Units Open`,
      limited: payload.totalUnits <= 2,
      ceilingHeight: '11.5 ft',
      naturalLight: 'Floor-to-ceiling daylight',
      palette: { bg: '#E7ECE8', primary: '#224A3E', accent: '#C85A32' },
      zones: ['Primary Work Zone', 'Meeting Room', 'Acoustic Booth', 'Pantry Lounge'],
      reviews: []
    };
    setSpaces((prev) => [previewSpace, ...prev]);
    notify(`Published ${previewSpace.name} (preview)!`);
  };

  const handleDeleteSpace = async (spaceId) => {
    if (apiConnected && user) {
      await api.deleteSpace(spaceId);
    }
    setSpaces((prev) => prev.filter((s) => s.id !== spaceId));
    notify('Workspace listing removed.');
  };

  const handleUpdateBookingStatus = async (booking, status, providerResponse) => {
    if (apiConnected && user) {
      const res = await api.updateBookingStatus(booking.id, status, providerResponse);
      const updated = res.booking || { ...booking, status, providerResponse: providerResponse || booking.providerResponse };
      setProviderBookings((prev) => prev.map((b) => (b.id === booking.id ? { ...b, ...updated } : b)));
      setBookings((prev) => prev.map((b) => (b.id === booking.id ? { ...b, ...updated } : b)));
      if (status === 'confirmed' && booking.status === 'pending' && (booking.type === 'instant' || booking.type === 'booking')) {
        applyLocalAvailabilityDelta(booking.spaceId, -1);
      }
      setLatestNotification({
        title: `Booking Update: Request ${booking.refId} ${status === 'confirmed' ? 'Approved' : status === 'declined' ? 'Rejected' : 'Completed'}`,
        body: providerResponse || `${booking.spaceName} status updated to ${status}. Email & SMS notification sent to ${booking.contactEmail}.`,
        status
      });
      notify(`Booking ${booking.refId} marked ${status} (Email/SMS sent).`);
      refreshKpis();
      return;
    }

    const next = bookings.map((b) =>
      b.refId === booking.refId
        ? { ...b, status, providerResponse: providerResponse || b.providerResponse }
        : b
    );
    setBookings(next);
    try {
      localStorage.setItem('workatlas_local_bookings', JSON.stringify(next));
    } catch {
      // ignore
    }
    pushLocalAlert(
      booking.contactEmail,
      booking.contactPhone,
      `booking_${status}`,
      `WorkAtlas Booking ${booking.refId} ${status.toUpperCase()}`,
      `Your request ${booking.refId} for ${booking.spaceName} is now ${status}.${providerResponse ? ` Note: ${providerResponse}` : ''}`
    );
    setLatestNotification({
      title: `Booking Update: Request ${booking.refId} ${status === 'confirmed' ? 'Approved' : status === 'declined' ? 'Rejected' : 'Completed'}`,
      body: providerResponse || `${booking.spaceName} updated to ${status}. Email & SMS alert delivered to ${booking.contactEmail}.`,
      status
    });
    if (status === 'confirmed' && booking.status === 'pending' && (booking.type === 'instant' || booking.type === 'booking')) {
      applyLocalAvailabilityDelta(booking.spaceId, -1);
    }
    notify(`Booking ${booking.refId} marked ${status} (Email/SMS alert sent).`);
  };

  const handleRespondBooking = async (booking, text) => {
    if (apiConnected && user) {
      await api.respondToBooking(booking.id, text);
      setProviderBookings((prev) => prev.map((b) => (b.id === booking.id ? { ...b, providerResponse: text } : b)));
      setBookings((prev) => prev.map((b) => (b.id === booking.id ? { ...b, providerResponse: text } : b)));
      notify(`Reply sent to ${booking.contactName} (Email/SMS dispatched).`);
      return;
    }
    setBookings((prev) => prev.map((b) => (b.refId === booking.refId ? { ...b, providerResponse: text } : b)));
    notify(`Response saved for ${booking.refId}`);
  };

  const handleAuthSuccess = async (loggedInUser) => {
    setUser(loggedInUser);
    setShowAuthModal(false);
    setAuthNotice('');
    notify(`Welcome back, ${loggedInUser.name}!`);
    if (loggedInUser.saved_preferences?.persons) setSmartMatchProfile(loggedInUser.saved_preferences);
    if (pendingFilterPatch) {
      setHasFiltered(true);
      setFilters((prev) => ({ ...prev, ...pendingFilterPatch }));
      setPendingFilterPatch(null);
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    }
    if (pendingDetailSpace) {
      setHasViewedDetails(true);
      setDetailSpace({
        ...pendingDetailSpace,
        match: smartMatchProfile ? pendingDetailSpace.match || computeSmartMatchClient(pendingDetailSpace, smartMatchProfile) : null
      });
      setPendingDetailSpace(null);
    }
    if (pendingBookingIntent) {
      setBookingState(pendingBookingIntent);
      setPendingBookingIntent(null);
    }
    if (apiConnected) {
      refreshKpis();
      try {
        const res = await api.getMyBookings();
        if (Array.isArray(res.bookings)) setBookings(res.bookings);
        const myInq = await api.getMyInquiries().catch(() => ({}));
        if (Array.isArray(myInq.inquiries)) setInquiries(myInq.inquiries);
        if (loggedInUser.role === 'owner' || loggedInUser.role === 'provider' || loggedInUser.role === 'admin') {
          const prov = await api.getProviderBookings();
          if (Array.isArray(prov.bookings)) setProviderBookings(prov.bookings);
          const provInq = await api.getProviderInquiries().catch(() => ({}));
          if (Array.isArray(provInq.inquiries)) setProviderInquiries(provInq.inquiries);
        }
      } catch {
        // ignore
      }
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    if (apiConnected) {
      setBookings([]);
      setProviderBookings([]);
    }
    notify('Signed out.');
  };

  const workflowState = {
    filtered: hasFiltered || Boolean(smartMatchProfile),
    matchedDisplayed: (hasFiltered || Boolean(smartMatchProfile)) && visibleSpaces.length > 0,
    viewedDetails: hasViewedDetails,
    hasBooking: bookings.length > 0,
    ownerReviewed: bookings.some((b) => ['confirmed', 'declined', 'completed'].includes(b.status)),
    notified: Boolean(latestNotification) || bookings.some((b) => ['confirmed', 'declined', 'completed'].includes(b.status)) || localNotifications.length > 1,
    completed: bookings.some((b) => b.status === 'completed')
  };

  const activeChips = [];
  if (filters.search.trim()) activeChips.push({ label: `"${filters.search.trim()}"`, clear: () => updateFilters({ search: '' }) });
  if (filters.city !== 'all') activeChips.push({ label: filters.city, clear: () => updateFilters({ city: 'all' }) });
  if (filters.segment !== 'all') activeChips.push({ label: tierLabel(filters.segment), clear: () => updateFilters({ segment: 'all' }) });
  if (filters.location !== 'all') activeChips.push({ label: filters.location, clear: () => updateFilters({ location: 'all' }) });
  if (filters.provider !== 'all') activeChips.push({ label: filters.provider, clear: () => updateFilters({ provider: 'all' }) });
  if (filters.onlyAvailable) activeChips.push({ label: 'Available now', clear: () => updateFilters({ onlyAvailable: false }) });
  if (onlySaved) activeChips.push({ label: 'Shortlisted', clear: () => setOnlySaved(false) });
  if (filters.persons > 0) activeChips.push({ label: `${filters.persons}+ ppl`, clear: () => updateFilters({ persons: 0 }) });
  if (filters.minArea > 0) activeChips.push({ label: `${filters.minArea.toLocaleString()}+ sq ft`, clear: () => updateFilters({ minArea: 0 }) });
  if (filters.maxBudget < 700000) activeChips.push({ label: `≤ ${formatCurrency(filters.maxBudget)}/mo`, clear: () => updateFilters({ maxBudget: 700000 }) });
  if (filters.amenities.length > 0) activeChips.push({ label: `${filters.amenities.length} amenities`, clear: () => updateFilters({ amenities: [] }) });

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        segment={filters.segment}
        onSelectSegment={(seg) => setFilters((prev) => ({ ...prev, segment: seg }))}
        onOpenSmartMatch={() => setShowSmartMatch(true)}
        onOpenConnections={() => setShowConnectionsModal(true)}
        onOpenCustomerCare={() => {
          setCareSpaceId('');
          setShowCustomerCare(true);
        }}
        onOpenBookings={() => setShowBookingsModal(true)}
        onOpenOwnerDashboard={() => setShowProviderPortal(true)}
        onOpenAdmin={() => setShowAdminModal(true)}
        onOpenProfile={() => setShowProfileModal(true)}
        bookingsCount={bookings.filter((b) => b.status !== 'cancelled').length}
        alertsCount={localNotifications.length}
        user={user}
        onOpenAuth={() => setShowAuthModal(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        <HeroSection
          segment={filters.segment}
          spaces={spaces}
          onQuickSearch={handleQuickSearch}
          onSelectCity={(city) => {
            updateFilters({ city });
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
          selectedCity={filters.city}
          onOpenWizard={() => setShowSmartMatch(true)}
          onClearMatch={() => {
            setSmartMatchProfile(null);
            localStorage.removeItem('workatlas_match_profile');
            notify('Smart Match ranking cleared.');
          }}
          onExploreCatalog={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
          smartMatchProfile={smartMatchProfile}
          totalSpaces={spaces.length}
        />

        <PlatformKpis
          kpis={kpis}
          live={apiConnected}
          onOpenSmartMatch={() => setShowSmartMatch(true)}
          onOpenBookings={() => setShowBookingsModal(true)}
          onSortTopRated={() => {
            setSortBy('rating-desc');
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onExploreCatalog={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
        />

        {latestNotification && (
          <div className="mx-auto mt-4 w-full max-w-[1320px] px-4">
            <div
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
                latestNotification.status === 'declined'
                  ? 'border-red-200 bg-red-50 text-red-800'
                  : 'border-emeraldBrand/30 bg-[#E4F4EE] text-[#134E3C]'
              }`}
            >
              <div>
                <strong className="block text-sm">{latestNotification.title}</strong>
                <span>{latestNotification.body}</span>
              </div>
              <div className="flex items-center gap-2">
                {latestNotification.status === 'confirmed' && (
                  <button
                    type="button"
                    onClick={() => setShowBookingsModal(true)}
                    className="rounded-lg bg-emeraldBrand px-3 py-1.5 font-semibold text-white"
                  >
                    Complete Booking
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLatestNotification(null)}
                  className="rounded border border-current/25 px-2.5 py-1 font-semibold"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        <section id="catalog" className="py-8 pb-20">
          <div className="mx-auto grid w-full max-w-[1320px] items-start gap-6 px-4 lg:grid-cols-[290px_1fr]">
            <FilterSidebar filters={filters} providers={providers} onChange={updateFilters} onReset={resetFilters} />

            <div>
              <div className="mb-3 rounded-xl border border-[#E2DFD7] bg-surface px-4 py-3">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  {(SEGMENT_CONTENT[filters.segment] || SEGMENT_CONTENT.all).catalogHeading}
                </h2>
                <p className="text-xs text-[#5A606B]">
                  {(SEGMENT_CONTENT[filters.segment] || SEGMENT_CONTENT.all).catalogSubheading}
                </p>
              </div>

              <div className="mb-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
                <button
                  type="button"
                  onClick={() => updateFilters({ city: 'all' })}
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    filters.city === 'all'
                      ? 'border-ink bg-ink text-white'
                      : 'border-[#E2DFD7] bg-surface text-[#5A606B] hover:border-ink hover:text-ink'
                  }`}
                >
                  All Cities ({spaces.length})
                </button>
                {CITIES.map((city) => {
                  const count = spaces.filter((s) => s.city === city).length;
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => updateFilters({ city: filters.city === city ? 'all' : city })}
                      className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        filters.city === city
                          ? 'border-ink bg-ink text-white'
                          : 'border-[#E2DFD7] bg-surface text-[#5A606B] hover:border-ink hover:text-ink'
                      }`}
                    >
                      {city} ({count})
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setOnlySaved((v) => !v)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition sm:ml-auto ${
                    onlySaved
                      ? 'border-accent bg-[#FBECE6] text-accent'
                      : 'border-[#E2DFD7] bg-surface text-[#5A606B] hover:border-accent hover:text-accent'
                  }`}
                >
                  ♥ Shortlisted ({savedIds.length})
                </button>
              </div>

              {shortlistedSpaces.length > 0 && (
                <div className="mb-4 rounded-xl border border-accent/25 bg-[#FFFDFB] p-4 shadow-sm">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-sm font-bold text-ink">
                        ♥ Shortlisted Companies ({shortlistedCompanies.length}) · {shortlistedSpaces.length}{' '}
                        {shortlistedSpaces.length === 1 ? 'Space' : 'Spaces'}
                      </h3>
                      <p className="text-[11px] text-[#5A606B]">
                        Companies: {shortlistedCompanies.join(', ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setOnlySaved((v) => !v)}
                        className="rounded-lg border border-[#CCC7BC] bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:border-ink"
                      >
                        {onlySaved ? 'Show All Spaces' : 'Filter Grid to Shortlisted'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSavedIds([]);
                          setOnlySaved(false);
                          localStorage.removeItem('workatlas_saved_spaces');
                        }}
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        Clear all
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                    {shortlistedSpaces.map((sp) => (
                      <div
                        key={sp.id}
                        className="flex items-center justify-between gap-2.5 rounded-lg border border-[#E2DFD7] bg-surface p-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={getCompanyImage(sp)}
                            alt={sp.providerName || sp.name}
                            className="h-11 w-14 shrink-0 rounded object-cover"
                          />
                          <div className="min-w-0">
                            <div className="truncate text-[10px] font-bold uppercase text-accent">
                              {sp.providerName}
                            </div>
                            <div className="truncate text-xs font-bold text-ink">{sp.name}</div>
                            <div className="truncate text-[11px] text-[#5A606B]">
                              {sp.city} · {formatCurrency(sp.monthlyPrice)}/mo
                            </div>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(sp)}
                            className="rounded border border-[#CCC7BC] px-2 py-1 text-[11px] font-semibold text-ink hover:border-ink"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSave(sp.id)}
                            aria-label={`Remove ${sp.name} from shortlist`}
                            className="rounded px-1.5 py-1 text-xs text-[#828894] hover:text-accent"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-3 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#828894]">
                  Quick Filters:
                </span>
                <button
                  type="button"
                  onClick={() => updateFilters({ onlyAvailable: !filters.onlyAvailable })}
                  className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                    filters.onlyAvailable
                      ? 'border-emeraldBrand bg-[#E4F4EE] text-emeraldBrand'
                      : 'border-[#E2DFD7] bg-surface text-[#5A606B] hover:border-ink hover:text-ink'
                  }`}
                >
                  ● Open Now
                </button>
                <button
                  type="button"
                  onClick={() => toggleAmenityFilter('24/7 Access')}
                  className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                    filters.amenities.includes('24/7 Access')
                      ? 'border-accent bg-[#FBECE6] text-accent'
                      : 'border-[#E2DFD7] bg-surface text-[#5A606B] hover:border-ink hover:text-ink'
                  }`}
                >
                  24/7 Entry
                </button>
                <button
                  type="button"
                  onClick={() => updateFilters({ maxBudget: filters.maxBudget <= 20000 ? 700000 : 20000 })}
                  className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                    filters.maxBudget <= 20000
                      ? 'border-accent bg-[#FBECE6] text-accent'
                      : 'border-[#E2DFD7] bg-surface text-[#5A606B] hover:border-ink hover:text-ink'
                  }`}
                >
                  Under ₹20k/mo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!user) {
                      requireStep2Login('Please sign in or register to use quick filters.');
                      return;
                    }
                    setHasFiltered(true);
                    setQuickTopRated((v) => !v);
                  }}
                  className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                    quickTopRated
                      ? 'border-[#B26B00] bg-[#FFF4DF] text-[#704400]'
                      : 'border-[#E2DFD7] bg-surface text-[#5A606B] hover:border-ink hover:text-ink'
                  }`}
                >
                  ★ 4.9+ Top Rated
                </button>
              </div>

              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-sm text-[#5A606B]">
                  <strong className="text-ink">{visibleSpaces.length}</strong> spaces matching your criteria
                  {activeChips.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={chip.clear}
                      className="inline-flex items-center gap-1 rounded-full border border-[#CCC7BC] bg-surface px-2.5 py-0.5 text-xs text-ink hover:border-accent hover:text-accent"
                      title="Remove filter"
                    >
                      {chip.label} <span aria-hidden="true">✕</span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-lg border border-[#CCC7BC] bg-surface p-0.5">
                    <button
                      type="button"
                      onClick={() => setPriceMode('monthly')}
                      aria-label="Show monthly pricing"
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                        priceMode === 'monthly' ? 'bg-accent text-white' : 'text-[#5A606B] hover:text-ink'
                      }`}
                    >
                      ₹/mo
                    </button>
                    <button
                      type="button"
                      onClick={() => setPriceMode('daily')}
                      aria-label="Show day pass pricing"
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                        priceMode === 'daily' ? 'bg-accent text-white' : 'text-[#5A606B] hover:text-ink'
                      }`}
                    >
                      ₹/day
                    </button>
                  </div>

                  <div className="inline-flex rounded-lg border border-[#CCC7BC] bg-surface p-0.5">
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      aria-label="Grid view"
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                        viewMode === 'grid' ? 'bg-ink text-white' : 'text-[#5A606B] hover:text-ink'
                      }`}
                    >
                      Grid
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      aria-label="List view"
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                        viewMode === 'list' ? 'bg-ink text-white' : 'text-[#5A606B] hover:text-ink'
                      }`}
                    >
                      List
                    </button>
                  </div>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="rounded-lg border border-[#CCC7BC] bg-surface px-3 py-1.5 text-xs font-semibold text-ink"
                    aria-label="Sort workspaces"
                  >
                    <option value="recommended">Sort: Smart Match / Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="area-desc">Area Size: Largest First</option>
                    <option value="capacity-desc">Capacity: Most Persons</option>
                    <option value="rating-desc">Highest Rated</option>
                  </select>
                </div>
              </div>

              {visibleSpaces.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#CCC7BC] bg-surface p-12 text-center">
                  <h3 className="font-display text-lg font-bold text-ink">No spaces match all active filters</h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#5A606B]">
                    Try relaxing your filters or use Smart Match to see the closest options.
                  </p>
                  <div className="mt-5 flex justify-center gap-3">
                    <button type="button" onClick={resetFilters} className="rounded-lg border border-[#CCC7BC] px-4 py-2 text-sm font-semibold text-ink">
                      Reset Filters
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const persons = filters.persons || 8;
                        handleRunSmartMatch({
                          orgType: persons === 1 ? 'individual' : persons >= 25 ? 'enterprise' : 'startup',
                          city: filters.city === 'all' ? 'any' : filters.city,
                          location: filters.location === 'all' ? 'any' : filters.location,
                          persons,
                          area: filters.minArea || persons * 100,
                          budget: filters.maxBudget < 700000 ? filters.maxBudget : 95000,
                          workStyle: 'any',
                          amenities: filters.amenities
                        });
                      }}
                      className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white"
                    >
                      Find Closest Matches
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className={
                    viewMode === 'list'
                      ? 'flex flex-col gap-4'
                      : 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3'
                  }
                >
                  {visibleSpaces.map((space) => (
                    <SpaceCard
                      key={space.id}
                      space={space}
                      viewMode={viewMode}
                      priceMode={priceMode}
                      activeAmenities={filters.amenities}
                      onFilterAmenity={toggleAmenityFilter}
                      isCompared={compareIds.includes(space.id)}
                      isSaved={savedIds.includes(space.id)}
                      onToggleCompare={toggleCompare}
                      onToggleSave={toggleSave}
                      onOpenDetail={handleOpenDetail}
                      onOpenBook={handleRequestBooking}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {compareIds.length > 0 && (
        <div className="fixed bottom-3 left-3 right-3 z-40 rounded-xl bg-[#1A1D21] px-4 py-3 text-white shadow-2xl sm:bottom-4 sm:left-1/2 sm:right-auto sm:w-[min(960px,calc(100%-24px))] sm:-translate-x-1/2">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <strong>Compare ({compareIds.length}/3)</strong>
              {comparedSpaces.map((s) => (
                <span key={s.id} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs">
                  <span className="max-w-[140px] truncate">{s.name}</span>
                  <button type="button" onClick={() => toggleCompare(s.id)} aria-label={`Remove ${s.name}`}>✕</button>
                </span>
              ))}
            </div>
            <div className="flex items-center justify-end gap-2">
              <button type="button" onClick={() => setCompareIds([])} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#D2D6DE] hover:bg-white/10">Clear</button>
              <button
                type="button"
                onClick={() => (compareIds.length < 2 ? notify('Select at least 2 spaces.') : setShowCompareModal(true))}
                className="rounded-lg bg-surface px-3.5 py-1.5 text-xs font-bold text-ink"
              >
                Compare Side-by-Side
              </button>
            </div>
          </div>
        </div>
      )}

      {showSmartMatch && <SmartMatchModal initialProfile={smartMatchProfile} segment={filters.segment} onClose={() => setShowSmartMatch(false)} onSubmit={handleRunSmartMatch} />}
      {detailSpace && (
        <SpaceDetailModal
          space={detailSpace}
          user={user}
          isCompared={compareIds.includes(detailSpace.id)}
          isSaved={savedIds.includes(detailSpace.id)}
          onToggleCompare={toggleCompare}
          onToggleSave={toggleSave}
          onReviewAdded={(res) => {
            if (res?.space) {
              setSpaces((prev) =>
                prev.map((s) =>
                  s.id === res.space.id
                    ? { ...s, rating: res.space.rating, reviewCount: res.space.reviewCount }
                    : s
                )
              );
              setDetailSpace((prev) =>
                prev && prev.id === res.space.id
                  ? { ...prev, rating: res.space.rating, reviewCount: res.space.reviewCount }
                  : prev
              );
            }
            if (res?.kpis) setKpis(res.kpis);
            else refreshKpis();
            notify('Feedback submitted — thank you!');
          }}
          onOpenCustomerCare={(spId) => {
            setDetailSpace(null);
            setCareSpaceId(spId || '');
            setShowCustomerCare(true);
          }}
          onBook={(s, mode) => { setDetailSpace(null); handleRequestBooking(s, mode); }}
          onClose={() => setDetailSpace(null)}
        />
      )}
      {showCompareModal && <CompareModal spaces={comparedSpaces} onBook={(s, mode) => { setShowCompareModal(false); handleRequestBooking(s, mode); }} onClose={() => setShowCompareModal(false)} />}
      {bookingState && (
        <BookingModal
          space={bookingState.space}
          initialMode={bookingState.mode}
          user={user}
          onConfirm={handleConfirmBooking}
          onViewBookings={() => { setBookingState(null); setShowBookingsModal(true); }}
          onOpenOwnerReview={() => { setBookingState(null); setShowProviderPortal(true); }}
          onClose={() => setBookingState(null)}
        />
      )}
      {showAuthModal && <AuthModal notice={authNotice} apiConnected={apiConnected} onSuccess={handleAuthSuccess} onClose={() => { setShowAuthModal(false); setAuthNotice(''); setPendingBookingIntent(null); setPendingDetailSpace(null); setPendingFilterPatch(null); }} />}
      {showBookingsModal && <MyBookingsModal bookings={bookings} inquiries={inquiries} onComplete={handleCompleteBooking} onCancel={handleCancelBooking} onClose={() => setShowBookingsModal(false)} />}
      {showProviderPortal && (
        <ProviderPortalModal
          spaces={spaces}
          bookings={providerBookings.length > 0 ? providerBookings : bookings}
          inquiries={providerInquiries.length > 0 ? providerInquiries : inquiries}
          user={user}
          apiConnected={apiConnected}
          onUpdateAvailability={handleUpdateAvailability}
          onCreateSpace={handleCreateSpace}
          onDeleteSpace={handleDeleteSpace}
          onUpdateBookingStatus={handleUpdateBookingStatus}
          onRespondBooking={handleRespondBooking}
          onReplyInquiry={async (inq, replyText) => {
            if (apiConnected && user) {
              await api.updateInquiry(inq.id, { status: 'reviewed', ownerReply: replyText });
            }
            setProviderInquiries((prev) => prev.map((x) => (x.id === inq.id ? { ...x, status: 'reviewed', ownerReply: replyText } : x)));
            setInquiries((prev) => prev.map((x) => (x.id === inq.id ? { ...x, status: 'reviewed', ownerReply: replyText } : x)));
            notify(`Replied to inquiry ${inq.refId}.`);
          }}
          onOpenAuth={() => { setShowProviderPortal(false); setShowAuthModal(true); }}
          onClose={() => setShowProviderPortal(false)}
        />
      )}
      {showProfileModal && <ProfileModal user={user} apiConnected={apiConnected} localNotifications={localNotifications} onUpdated={(u) => setUser(u)} onClose={() => setShowProfileModal(false)} />}
      {showConnectionsModal && <ConnectionsModal user={user} spaces={spaces} apiConnected={apiConnected} onClose={() => setShowConnectionsModal(false)} />}
      {showCustomerCare && (
        <CustomerCareModal
          user={user}
          spaces={spaces}
          apiConnected={apiConnected}
          initialSpaceId={careSpaceId}
          onClose={() => setShowCustomerCare(false)}
        />
      )}
      {showAdminModal && <AdminModal onSpaceChanged={refreshSpaces} onClose={() => setShowAdminModal(false)} />}

      {showScrollTop && (
        <div
          className={`fixed right-4 z-30 flex items-center gap-2 ${
            compareIds.length > 0 ? 'bottom-20 sm:bottom-20' : 'bottom-5'
          }`}
        >
          <button
            type="button"
            onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
            className="rounded-full border border-[#CCC7BC] bg-surface px-3.5 py-2 text-xs font-bold text-ink shadow-lg transition hover:border-ink hover:bg-muted lg:hidden"
          >
            Filters
          </button>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="rounded-full border border-[#CCC7BC] bg-surface px-3.5 py-2 text-xs font-bold text-ink shadow-lg transition hover:border-ink hover:bg-muted"
          >
            ↑ Top
          </button>
        </div>
      )}

      {toast && (
        <div className="fixed top-20 right-5 z-50 rounded-lg bg-[#1A1D21] px-4 py-2.5 text-xs font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}

      <footer className="border-t border-[#E2DFD7] bg-surface py-5 text-xs text-[#5A606B]">
        <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-2 px-4">
          <div><strong className="text-ink">WorkAtlas</strong> — Co-Working Discovery, Smart Matching, Meetings &amp; Real-Time Booking</div>
          <div className="flex flex-wrap items-center gap-3">
            <span>Bengaluru · Mumbai · Delhi NCR · Hyderabad · Pune</span>
            <button
              type="button"
              onClick={() => {
                setCareSpaceId('');
                setShowCustomerCare(true);
              }}
              className="font-semibold text-accent hover:underline"
            >
              Customer Care (+91 80 4568 2900)
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
