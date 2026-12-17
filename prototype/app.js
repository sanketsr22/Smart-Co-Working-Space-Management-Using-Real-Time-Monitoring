(() => {
  'use strict';

  const AMENITIES = [
    'High-Speed Fiber Wi-Fi',
    'Meeting Rooms',
    '24/7 Access',
    'Ergonomic Seating',
    'Filter Coffee & Chai Pantry',
    'Acoustic Phone Booths',
    'Dedicated Parking',
    'Event & Demo Space',
    'Enterprise VLAN & IT Support',
    'Printing & Scanning',
    'Pet-Friendly',
    'Wellness & Showers'
  ];

  const ADDONS = [
    { id: 'parking', label: 'Reserved Basement Parking (2 cars / 4 two-wheelers)', monthly: 4500, daily: 350 },
    { id: 'vlan', label: 'Dedicated Private VLAN & Static IP', monthly: 6000, daily: 0 },
    { id: 'catering', label: 'Team Chai, Coffee & Lunch Credits', monthly: 9500, daily: 650 },
    { id: 'boardroom', label: '10 Extra Boardroom Hours', monthly: 5500, daily: 1200 }
  ];

  const SPACES = [
    {
      id: 'solis-pod-1',
      name: 'Koramangala Focus Pod',
      tier: 'individual',
      location: 'Koramangala Tech Hub, Bengaluru',
      address: '80 Feet Road, 4th Block, Koramangala',
      personsMin: 1,
      personsMax: 2,
      areaSqFt: 140,
      monthlyPrice: 11500,
      dayPassPrice: 750,
      rating: 4.9,
      reviewCount: 118,
      availability: 'Available Now',
      limited: false,
      workStyle: 'focus',
      ceilingHeight: '10.5 ft',
      naturalLight: 'East-facing glass facade',
      palette: { bg: '#E7ECE8', primary: '#224A3E', accent: '#C85A32' },
      zones: ['Dual-Monitor Desk', 'Acoustic Wall Panel', 'Locker Storage'],
      amenities: [
        'High-Speed Fiber Wi-Fi',
        '24/7 Access',
        'Ergonomic Seating',
        'Filter Coffee & Chai Pantry',
        'Acoustic Phone Booths',
        'Printing & Scanning'
      ],
      highlights: 'Sound-isolated solo studio ideal for deep technical work, indie founders, or remote specialists.',
      reviews: [
        { author: 'Aarav M.', role: 'Product Designer', score: 5.0, text: 'Pin-drop quiet with zero Wi-Fi jitter on calls.' }
      ]
    },
    {
      id: 'atelier-desk-2',
      name: 'Indiranagar Studio Desk',
      tier: 'individual',
      location: 'Indiranagar 100ft Rd, Bengaluru',
      address: '100 Feet Road, HAL 2nd Stage, Indiranagar',
      personsMin: 1,
      personsMax: 3,
      areaSqFt: 210,
      monthlyPrice: 9500,
      dayPassPrice: 650,
      rating: 4.8,
      reviewCount: 94,
      availability: 'Available Now',
      limited: false,
      workStyle: 'collaborative',
      ceilingHeight: '13 ft',
      naturalLight: 'Skylight timber atrium',
      palette: { bg: '#EFE6DC', primary: '#4D3627', accent: '#C85A32' },
      zones: ['Dedicated Studio Desk', 'Print & Material Bar', 'Chai & Espresso Lounge'],
      amenities: [
        'High-Speed Fiber Wi-Fi',
        'Ergonomic Seating',
        'Filter Coffee & Chai Pantry',
        'Printing & Scanning',
        'Pet-Friendly',
        'Acoustic Phone Booths'
      ],
      highlights: 'Warm timber loft tailored for freelancers, writers, and independent consultants.',
      reviews: [
        { author: 'Ananya S.', role: 'Brand Strategist', score: 4.9, text: 'Inspiring space walking distance from Indiranagar Metro.' }
      ]
    },
    {
      id: 'meridian-desk-3',
      name: 'BKC Executive Desk',
      tier: 'individual',
      location: 'Bandra-Kurla Complex (BKC), Mumbai',
      address: 'G Block, Platina Tower, BKC',
      personsMin: 1,
      personsMax: 2,
      areaSqFt: 165,
      monthlyPrice: 16500,
      dayPassPrice: 1150,
      rating: 4.7,
      reviewCount: 67,
      availability: '3 Desks Left',
      limited: true,
      workStyle: 'executive',
      ceilingHeight: '11 ft',
      naturalLight: 'Panoramic BKC skyline view',
      palette: { bg: '#E3E8EE', primary: '#1F3044', accent: '#B26B00' },
      zones: ['Executive Sit-Stand Desk', 'Concierge Reception', 'Private Call Alcove'],
      amenities: [
        'High-Speed Fiber Wi-Fi',
        'Meeting Rooms',
        '24/7 Access',
        'Ergonomic Seating',
        'Filter Coffee & Chai Pantry',
        'Acoustic Phone Booths',
        'Printing & Scanning',
        'Wellness & Showers'
      ],
      highlights: 'Concierge-staffed executive membership in Mumbai’s premier financial hub.',
      reviews: [
        { author: 'Rohan V.', role: 'Independent Advisor', score: 4.7, text: 'Polished reception leaves a strong impression on clients.' }
      ]
    },
    {
      id: 'spark-loft-4',
      name: 'Spark Seed Studio',
      tier: 'startup',
      location: 'Koramangala Tech Hub, Bengaluru',
      address: '1st Main Road, 7th Block, Koramangala',
      personsMin: 4,
      personsMax: 10,
      areaSqFt: 880,
      monthlyPrice: 68000,
      dayPassPrice: 4800,
      rating: 4.9,
      reviewCount: 83,
      availability: 'Available Now',
      limited: false,
      workStyle: 'collaborative',
      ceilingHeight: '12 ft',
      naturalLight: 'Wrap-around glass windows',
      palette: { bg: '#F2E5DD', primary: '#3A2A24', accent: '#C85A32' },
      zones: ['8-Desk Team Bullpen', '6-Person Glass Huddle Room', 'Whiteboard Sprint Wall', '2 Phone Booths'],
      amenities: [
        'High-Speed Fiber Wi-Fi',
        'Meeting Rooms',
        '24/7 Access',
        'Ergonomic Seating',
        'Filter Coffee & Chai Pantry',
        'Acoustic Phone Booths',
        'Printing & Scanning',
        'Pet-Friendly'
      ],
      highlights: 'Move-in ready private glass suite built for early-stage product and engineering teams.',
      reviews: [
        { author: 'Priya N.', role: 'Co-Founder & CTO', score: 5.0, text: 'Moved in with 8 engineers in 48 hours with zero friction.' }
      ]
    },
    {
      id: 'foundry-suite-5',
      name: 'Foundry HITEC Suite',
      tier: 'startup',
      location: 'HITEC City, Hyderabad',
      address: 'Mindspace Madhapur Road, Floor 5',
      personsMin: 8,
      personsMax: 16,
      areaSqFt: 1450,
      monthlyPrice: 92000,
      dayPassPrice: 6500,
      rating: 4.8,
      reviewCount: 59,
      availability: 'Available Now',
      limited: false,
      workStyle: 'collaborative',
      ceilingHeight: '11.5 ft',
      naturalLight: 'Terrace-facing atrium windows',
      palette: { bg: '#E1ECEE', primary: '#183C47', accent: '#196B52' },
      zones: ['14-Seat Open Pod', '8-Seat Glass Boardroom', 'Lounge Breakout', 'Private Kitchenette'],
      amenities: [
        'High-Speed Fiber Wi-Fi',
        'Meeting Rooms',
        '24/7 Access',
        'Ergonomic Seating',
        'Filter Coffee & Chai Pantry',
        'Acoustic Phone Booths',
        'Dedicated Parking',
        'Event & Demo Space',
        'Wellness & Showers'
      ],
      highlights: 'Bright HITEC City suite with terrace access, parking, and demo-night amphitheater.',
      reviews: [
        { author: 'Karthik C.', role: 'VP Operations', score: 4.8, text: 'Hosted two customer workshops on the demo stage effortlessly.' }
      ]
    },
    {
      id: 'quietcraft-6',
      name: 'Baner Deep-Work Suite',
      tier: 'startup',
      location: 'Baner IT Park, Pune',
      address: 'Baner-Pashan Link Road, Suite 204',
      personsMin: 6,
      personsMax: 14,
      areaSqFt: 1300,
      monthlyPrice: 74000,
      dayPassPrice: 5200,
      rating: 4.7,
      reviewCount: 41,
      availability: 'Available Now',
      limited: false,
      workStyle: 'focus',
      ceilingHeight: '10.5 ft',
      naturalLight: 'Courtyard garden views',
      palette: { bg: '#E8EDE6', primary: '#283A2C', accent: '#196B52' },
      zones: ['12 Acoustic Workstations', 'Quiet Library Corner', '6-Person Zoom Room', 'Server Closet'],
      amenities: [
        'High-Speed Fiber Wi-Fi',
        'Meeting Rooms',
        '24/7 Access',
        'Ergonomic Seating',
        'Acoustic Phone Booths',
        'Dedicated Parking',
        'Enterprise VLAN & IT Support',
        'Printing & Scanning'
      ],
      highlights: 'Acoustic-engineered suite with campus parking and dedicated IT closet for AI/R&D teams.',
      reviews: [
        { author: 'Sneha K.', role: 'ML Team Lead', score: 4.8, text: 'Ample parking and quiet acoustics make hybrid days productive.' }
      ]
    },
    {
      id: 'canvas-media-7',
      name: 'Lower Parel Media Loft',
      tier: 'startup',
      location: 'Lower Parel Business District, Mumbai',
      address: 'Senapati Bapat Marg, Kamla Mills, Floor 3',
      personsMin: 10,
      personsMax: 22,
      areaSqFt: 2100,
      monthlyPrice: 148000,
      dayPassPrice: 9800,
      rating: 4.9,
      reviewCount: 74,
      availability: '1 Suite Left',
      limited: true,
      workStyle: 'collaborative',
      ceilingHeight: '14 ft',
      naturalLight: 'North-facing studio clerestory',
      palette: { bg: '#F4E6DF', primary: '#492727', accent: '#C85A32' },
      zones: ['18-Seat Studio Floor', 'Podcast/Edit Booth', '10-Seat Client Review Room', 'Soft Seating Hub'],
      amenities: [
        'High-Speed Fiber Wi-Fi',
        'Meeting Rooms',
        '24/7 Access',
        'Ergonomic Seating',
        'Filter Coffee & Chai Pantry',
        'Acoustic Phone Booths',
        'Event & Demo Space',
        'Printing & Scanning',
        'Pet-Friendly'
      ],
      highlights: 'High-ceilinged creative HQ featuring an acoustic edit booth and client presentation lounge.',
      reviews: [
        { author: 'Neha B.', role: 'Creative Director', score: 4.9, text: 'Clients love walking into this Lower Parel loft.' }
      ]
    },
    {
      id: 'vanguard-25-8',
      name: 'Cyber Hub Growth Wing',
      tier: 'startup',
      location: 'Cyber Hub, Gurugram (Delhi NCR)',
      address: 'DLF Cyber City Phase II, Tower B, Floor 11',
      personsMin: 14,
      personsMax: 28,
      areaSqFt: 2650,
      monthlyPrice: 195000,
      dayPassPrice: 13500,
      rating: 4.8,
      reviewCount: 52,
      availability: 'Available Now',
      limited: false,
      workStyle: 'executive',
      ceilingHeight: '11 ft',
      naturalLight: 'Corner panoramic glass',
      palette: { bg: '#E5E8EE', primary: '#202B3D', accent: '#C85A32' },
      zones: ['24-Desk Open Wing', '12-Seat Executive Boardroom', '2 Private Manager Offices', 'Private Pantry'],
      amenities: [
        'High-Speed Fiber Wi-Fi',
        'Meeting Rooms',
        '24/7 Access',
        'Ergonomic Seating',
        'Filter Coffee & Chai Pantry',
        'Acoustic Phone Booths',
        'Enterprise VLAN & IT Support',
        'Printing & Scanning',
        'Wellness & Showers'
      ],
      highlights: 'Turnkey Series A/B office wing in Gurugram Cyber City with keycard access and IT support.',
      reviews: [
        { author: 'Vikram P.', role: 'Head of Finance', score: 4.8, text: 'Direct Rapid Metro connectivity and flexible terms.' }
      ]
    },
    {
      id: 'nexus-grid-9',
      name: 'Nexus Bengaluru Tech Floor',
      tier: 'enterprise',
      location: 'Indiranagar 100ft Rd, Bengaluru',
      address: 'Outer Ring Road / Domlur Tech Plaza, Floor 9',
      personsMin: 25,
      personsMax: 50,
      areaSqFt: 4800,
      monthlyPrice: 340000,
      dayPassPrice: 22000,
      rating: 4.9,
      reviewCount: 63,
      availability: 'Available Now',
      limited: false,
      workStyle: 'collaborative',
      ceilingHeight: '12 ft',
      naturalLight: '360-degree glass perimeter',
      palette: { bg: '#E3EAEB', primary: '#17333A', accent: '#C85A32' },
      zones: ['44-Desk Modular Neighborhoods', '2 Conference Suites', 'All-Hands Townhall (60 pax)', '4 Phone Booths'],
      amenities: [
        'High-Speed Fiber Wi-Fi',
        'Meeting Rooms',
        '24/7 Access',
        'Ergonomic Seating',
        'Filter Coffee & Chai Pantry',
        'Acoustic Phone Booths',
        'Dedicated Parking',
        'Event & Demo Space',
        'Enterprise VLAN & IT Support',
        'Printing & Scanning',
        'Wellness & Showers'
      ],
      highlights: 'Full-floor enterprise wing with dual-ISP failover, badge security, and townhall space.',
      reviews: [
        { author: 'Divya W.', role: 'Workplace Director', score: 4.9, text: 'Zero-downtime networking and seamless badge provisioning.' }
      ]
    },
    {
      id: 'sovereign-10',
      name: 'Sovereign BKC Corporate Floor',
      tier: 'enterprise',
      location: 'Bandra-Kurla Complex (BKC), Mumbai',
      address: 'Maker Maxity, 4th North Avenue, Floor 12',
      personsMin: 35,
      personsMax: 75,
      areaSqFt: 6800,
      monthlyPrice: 580000,
      dayPassPrice: 38000,
      rating: 4.9,
      reviewCount: 38,
      availability: 'Available Now',
      limited: false,
      workStyle: 'executive',
      ceilingHeight: '11.5 ft',
      naturalLight: 'Full-floor skyline exposure',
      palette: { bg: '#E6E7EC', primary: '#1B2230', accent: '#B26B00' },
      zones: ['60-Desk Executive Floor', '3 Glass Boardrooms', 'Private Reception Desk', 'Dedicated Server Room'],
      amenities: [
        'High-Speed Fiber Wi-Fi',
        'Meeting Rooms',
        '24/7 Access',
        'Ergonomic Seating',
        'Filter Coffee & Chai Pantry',
        'Acoustic Phone Booths',
        'Dedicated Parking',
        'Enterprise VLAN & IT Support',
        'Printing & Scanning',
        'Wellness & Showers'
      ],
      highlights: 'ISO-ready private corporate floor in BKC with manned reception and SLA IT support.',
      reviews: [
        { author: 'Siddharth G.', role: 'VP Real Estate', score: 5.0, text: 'Replaced a 5-year lease with this turnkey floor in three weeks.' }
      ]
    },
    {
      id: 'harbor-campus-11',
      name: 'HITEC Innovation Wing',
      tier: 'enterprise',
      location: 'HITEC City, Hyderabad',
      address: 'Knowledge City Campus, Building B',
      personsMin: 40,
      personsMax: 90,
      areaSqFt: 7400,
      monthlyPrice: 440000,
      dayPassPrice: 28500,
      rating: 4.8,
      reviewCount: 44,
      availability: 'Available Next Week',
      limited: true,
      workStyle: 'collaborative',
      ceilingHeight: '13 ft',
      naturalLight: 'Atrium & landscaped deck',
      palette: { bg: '#DFECEA', primary: '#163D36', accent: '#196B52' },
      zones: ['80-Seat Agile Floor', 'Event & Training Amphitheater', '5 Huddle Rooms', 'Cafeteria & Wellness Wing'],
      amenities: [
        'High-Speed Fiber Wi-Fi',
        'Meeting Rooms',
        '24/7 Access',
        'Ergonomic Seating',
        'Filter Coffee & Chai Pantry',
        'Acoustic Phone Booths',
        'Dedicated Parking',
        'Event & Demo Space',
        'Enterprise VLAN & IT Support',
        'Printing & Scanning',
        'Pet-Friendly',
        'Wellness & Showers'
      ],
      highlights: 'Flagship Hyderabad campus wing featuring every amenity, parking, and team deck.',
      reviews: [
        { author: 'Meera D.', role: 'Chief People Officer', score: 4.9, text: 'Engineers love the campus and every amenity is included.' }
      ]
    },
    {
      id: 'northgate-hq-12',
      name: 'Connaught Enterprise Pavilion',
      tier: 'enterprise',
      location: 'Connaught Place, New Delhi',
      address: 'Barakhamba Road, Statesman House, Floor 8',
      personsMin: 50,
      personsMax: 120,
      areaSqFt: 8500,
      monthlyPrice: 520000,
      dayPassPrice: 34000,
      rating: 4.7,
      reviewCount: 31,
      availability: 'Available Now',
      limited: false,
      workStyle: 'focus',
      ceilingHeight: '12 ft',
      naturalLight: 'Park-facing glass curtain wall',
      palette: { bg: '#E7EAE5', primary: '#253129', accent: '#196B52' },
      zones: ['100-Desk Quiet Wing', '4 Training & Seminar Rooms', 'Dedicated Parking Garage', 'IT Operations Lab'],
      amenities: [
        'High-Speed Fiber Wi-Fi',
        'Meeting Rooms',
        '24/7 Access',
        'Ergonomic Seating',
        'Filter Coffee & Chai Pantry',
        'Acoustic Phone Booths',
        'Dedicated Parking',
        'Event & Demo Space',
        'Enterprise VLAN & IT Support',
        'Printing & Scanning',
        'Wellness & Showers'
      ],
      highlights: 'High-capacity central Delhi enterprise pavilion with metro access and full IT lab.',
      reviews: [
        { author: 'Rajesh L.', role: 'IT Infrastructure Lead', score: 4.7, text: 'Great value per sq ft right in central Delhi.' }
      ]
    },
    {
      id: 'pulse-micro-13',
      name: 'Baner Agile Pod',
      tier: 'startup',
      location: 'Baner IT Park, Pune',
      address: 'Balewadi High Street, Suite 6C',
      personsMin: 2,
      personsMax: 6,
      areaSqFt: 520,
      monthlyPrice: 42000,
      dayPassPrice: 3000,
      rating: 4.8,
      reviewCount: 77,
      availability: 'Available Now',
      limited: false,
      workStyle: 'focus',
      ceilingHeight: '11 ft',
      naturalLight: 'Dual-aspect corner windows',
      palette: { bg: '#EFEBE2', primary: '#2E312B', accent: '#C85A32' },
      zones: ['6-Desk Private Room', '4-Person Glass Call Room', 'Private Gear Wall'],
      amenities: [
        'High-Speed Fiber Wi-Fi',
        'Meeting Rooms',
        '24/7 Access',
        'Ergonomic Seating',
        'Filter Coffee & Chai Pantry',
        'Acoustic Phone Booths',
        'Printing & Scanning'
      ],
      highlights: 'Compact, lockable private office for 2–6 person founding teams in Pune.',
      reviews: [
        { author: 'Tariq M.', role: 'Founder', score: 4.8, text: 'Ideal step up for our 5-person seed team.' }
      ]
    },
    {
      id: 'verve-studio-14',
      name: 'Cyber Hub Flex Desk',
      tier: 'individual',
      location: 'Cyber Hub, Gurugram (Delhi NCR)',
      address: 'DLF Cyber Hub, Building 8, Gallery 1',
      personsMin: 1,
      personsMax: 2,
      areaSqFt: 155,
      monthlyPrice: 12000,
      dayPassPrice: 850,
      rating: 4.9,
      reviewCount: 105,
      availability: 'Available Now',
      limited: false,
      workStyle: 'focus',
      ceilingHeight: '12 ft',
      naturalLight: 'Courtyard daylight',
      palette: { bg: '#E1ECEA', primary: '#1E3F3B', accent: '#C85A32' },
      zones: ['Window Dedicated Desk', 'Quiet Reading Lounge', 'Locker & Shower'],
      amenities: [
        'High-Speed Fiber Wi-Fi',
        '24/7 Access',
        'Ergonomic Seating',
        'Filter Coffee & Chai Pantry',
        'Acoustic Phone Booths',
        'Dedicated Parking',
        'Pet-Friendly',
        'Wellness & Showers'
      ],
      highlights: 'Quiet Cyber Hub workstation with metro access, parking, and high-speed fiber.',
      reviews: [
        { author: 'Ishaan S.', role: 'Indie Developer', score: 4.9, text: 'Fast Wi-Fi, great food court downstairs, zero commute stress.' }
      ]
    }
  ];

  const BOOKINGS_STORAGE_KEY = 'workatlas_bookings_v1';

  const state = {
    filters: {
      search: '',
      segment: 'all',
      location: 'all',
      persons: 0,
      minArea: 0,
      maxBudget: 700000,
      amenities: []
    },
    sortBy: 'recommended',
    smartMatchProfile: null,
    compareIds: [],
    bookings: loadBookings(),
    activeDetailSpaceId: null,
    activeDetailTerm: 'monthly',
    activeBookingSpaceId: null,
    activeBookingMode: 'instant'
  };

  // DOM References
  const els = {
    navLinks: document.querySelectorAll('.nav-link'),
    heroSearchInput: document.getElementById('heroSearchInput'),
    heroPersonsInput: document.getElementById('heroPersonsInput'),
    heroBudgetInput: document.getElementById('heroBudgetInput'),
    heroMatchBtn: document.getElementById('heroMatchBtn'),
    heroOpenWizardBtn: document.getElementById('heroOpenWizardBtn'),
    openSmartMatchBtn: document.getElementById('openSmartMatchBtn'),
    clearMatchBtn: document.getElementById('clearMatchBtn'),
    matchStatusLabel: document.getElementById('matchStatusLabel'),
    activeMatchProfileSummary: document.getElementById('activeMatchProfileSummary'),
    filterSegment: document.getElementById('filterSegment'),
    filterLocation: document.getElementById('filterLocation'),
    filterPersons: document.getElementById('filterPersons'),
    filterPersonsValue: document.getElementById('filterPersonsValue'),
    filterMinArea: document.getElementById('filterMinArea'),
    filterAreaValue: document.getElementById('filterAreaValue'),
    filterMaxBudget: document.getElementById('filterMaxBudget'),
    filterBudgetValue: document.getElementById('filterBudgetValue'),
    amenityCheckboxes: document.getElementById('amenityCheckboxes'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    sortSelect: document.getElementById('sortSelect'),
    resultsCount: document.getElementById('resultsCount'),
    activeFilterChips: document.getElementById('activeFilterChips'),
    spacesGrid: document.getElementById('spacesGrid'),
    emptyState: document.getElementById('emptyState'),
    emptyResetBtn: document.getElementById('emptyResetBtn'),
    emptySmartMatchBtn: document.getElementById('emptySmartMatchBtn'),
    compareBar: document.getElementById('compareBar'),
    compareCount: document.getElementById('compareCount'),
    comparePills: document.getElementById('comparePills'),
    clearCompareBtn: document.getElementById('clearCompareBtn'),
    openCompareModalBtn: document.getElementById('openCompareModalBtn'),
    smartMatchModal: document.getElementById('smartMatchModal'),
    smartMatchForm: document.getElementById('smartMatchForm'),
    smAmenitiesGrid: document.getElementById('smAmenitiesGrid'),
    detailModal: document.getElementById('detailModal'),
    detailBadges: document.getElementById('detailBadges'),
    detailModalTitle: document.getElementById('detailModalTitle'),
    detailLocationSub: document.getElementById('detailLocationSub'),
    detailModalBody: document.getElementById('detailModalBody'),
    compareModal: document.getElementById('compareModal'),
    compareModalBody: document.getElementById('compareModalBody'),
    bookingModal: document.getElementById('bookingModal'),
    bookingSpaceTierBadge: document.getElementById('bookingSpaceTierBadge'),
    bookingModalTitle: document.getElementById('bookingModalTitle'),
    bookingSpaceMeta: document.getElementById('bookingSpaceMeta'),
    bookingModalBody: document.getElementById('bookingModalBody'),
    openBookingsBtn: document.getElementById('openBookingsBtn'),
    bookingsCountBadge: document.getElementById('bookingsCountBadge'),
    myBookingsModal: document.getElementById('myBookingsModal'),
    myBookingsBody: document.getElementById('myBookingsBody'),
    toast: document.getElementById('toast')
  };

  function loadBookings() {
    try {
      const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveBookings() {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(state.bookings));
    } catch {
      // Ignore storage quota errors in private browsing
    }
    updateBookingsBadge();
  }

  function updateBookingsBadge() {
    els.bookingsCountBadge.textContent = String(state.bookings.length);
  }

  function formatCurrency(num) {
    return '₹' + Math.round(num).toLocaleString('en-IN');
  }

  function tierLabel(tier) {
    if (tier === 'individual') return 'Individual';
    if (tier === 'startup') return 'Startup';
    return 'Enterprise';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, 3200);
  }

  // Smart Match Scoring Engine
  function computeSmartMatch(space, profile) {
    if (!profile) return null;

    let score = 0;
    const reasons = [];
    const tradeoffs = [];

    // 1. Capacity / Persons Fit (28 pts)
    const p = Math.max(1, Number(profile.persons) || 1);
    if (p >= space.personsMin && p <= space.personsMax) {
      const utilization = p / space.personsMax;
      if (utilization >= 0.45 && utilization <= 0.9) {
        score += 28;
        reasons.push(`Ideal capacity for ${p} ${p === 1 ? 'person' : 'people'} (fits ${space.personsMin}–${space.personsMax})`);
      } else {
        score += 23;
        reasons.push(`Accommodates ${p} ${p === 1 ? 'person' : 'people'} (${space.personsMax} max)`);
      }
    } else if (p < space.personsMin) {
      const ratio = p / space.personsMin;
      score += Math.max(8, Math.round(20 * ratio));
      tradeoffs.push(`Larger than needed (built for ${space.personsMin}–${space.personsMax} people)`);
    } else {
      const deficit = (p - space.personsMax) / p;
      score += Math.max(0, Math.round(16 * (1 - deficit * 1.6)));
      tradeoffs.push(`Under capacity by ${p - space.personsMax} ${p - space.personsMax === 1 ? 'seat' : 'seats'}`);
    }

    // 2. Budget Fit (25 pts)
    const budget = Math.max(100, Number(profile.budget) || 1000);
    if (space.monthlyPrice <= budget) {
      const savingsPct = Math.round(((budget - space.monthlyPrice) / budget) * 100);
      score += 25;
      if (savingsPct >= 10) {
        reasons.push(`${formatCurrency(space.monthlyPrice)}/mo is ${savingsPct}% under your budget`);
      } else {
        reasons.push(`Within your ${formatCurrency(budget)}/mo budget`);
      }
    } else {
      const overRatio = (space.monthlyPrice - budget) / budget;
      if (overRatio <= 0.25) {
        score += Math.round(18 * (1 - overRatio * 2.5));
        tradeoffs.push(`${Math.round(overRatio * 100)}% over your monthly budget`);
      } else {
        score += 2;
        tradeoffs.push(`Significantly above ${formatCurrency(budget)}/mo budget`);
      }
    }

    // 3. Area Size Fit (20 pts)
    const targetArea = Math.max(50, Number(profile.area) || 100);
    const areaRatio = space.areaSqFt / targetArea;
    if (areaRatio >= 0.85 && areaRatio <= 1.45) {
      score += 20;
      reasons.push(`${space.areaSqFt.toLocaleString()} sq ft matches your ${targetArea.toLocaleString()} sq ft target`);
    } else if (areaRatio > 1.45) {
      score += 15;
    } else if (areaRatio >= 0.6) {
      score += 12;
      tradeoffs.push(`Slightly smaller (${space.areaSqFt.toLocaleString()} vs ${targetArea.toLocaleString()} sq ft)`);
    } else {
      score += 4;
      tradeoffs.push(`Much smaller than ${targetArea.toLocaleString()} sq ft target`);
    }

    // 4. Required Amenities (17 pts)
    const reqAmenities = profile.amenities || [];
    if (reqAmenities.length === 0) {
      const richness = Math.min(1, space.amenities.length / 9);
      score += Math.round(12 + richness * 5);
    } else {
      const matched = reqAmenities.filter((a) => space.amenities.includes(a));
      const missing = reqAmenities.filter((a) => !space.amenities.includes(a));
      const pct = matched.length / reqAmenities.length;
      score += Math.round(17 * pct);
      if (missing.length === 0) {
        reasons.push(`Includes all ${reqAmenities.length} must-have amenities`);
      } else {
        tradeoffs.push(`Missing: ${missing.slice(0, 2).join(', ')}${missing.length > 2 ? ` +${missing.length - 2}` : ''}`);
      }
    }

    // 5. Location, Work Style & Organization Tier (10 pts)
    let contextPts = 0;
    if (profile.location === 'any' || profile.location === space.location) {
      contextPts += 4;
      if (profile.location === space.location) {
        reasons.push(`Located in ${space.location}`);
      }
    } else {
      tradeoffs.push(`Located in ${space.location}`);
    }

    if (profile.workStyle === 'any' || profile.workStyle === space.workStyle) {
      contextPts += 3;
    }

    if (profile.orgType === space.tier) {
      contextPts += 3;
    } else if (
      (profile.orgType === 'startup' && space.tier === 'enterprise' && p >= 20) ||
      (profile.orgType === 'individual' && space.tier === 'startup' && p >= 3)
    ) {
      contextPts += 2;
    }

    score += contextPts;
    const clamped = Math.max(5, Math.min(99, Math.round(score)));

    return {
      score: clamped,
      reasons: reasons.slice(0, 3),
      tradeoffs: tradeoffs.slice(0, 2)
    };
  }

  // Architectural SVG artwork for cards (100% self-contained, crisp offline & online)
  function renderCardVisualSvg(space) {
    const { bg, primary, accent } = space.palette;
    const cols = space.tier === 'enterprise' ? 4 : space.tier === 'startup' ? 3 : 2;
    let desksSvg = '';
    for (let i = 0; i < cols; i++) {
      const x = 36 + i * 64;
      desksSvg += `
        <rect x="${x}" y="52" width="44" height="24" rx="4" fill="${primary}" fill-opacity="0.16" stroke="${primary}" stroke-opacity="0.35" />
        <circle cx="${x + 22}" cy="90" r="6" fill="${primary}" fill-opacity="0.28" />
      `;
    }
    return `
      <svg class="card-visual-bg" viewBox="0 0 360 162" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="360" height="162" fill="${bg}" />
        <g stroke="${primary}" stroke-opacity="0.1" stroke-width="1">
          <line x1="0" y1="40" x2="360" y2="40" />
          <line x1="0" y1="120" x2="360" y2="120" />
          <line x1="90" y1="0" x2="90" y2="162" />
          <line x1="270" y1="0" x2="270" y2="162" />
        </g>
        <rect x="20" y="24" width="320" height="114" rx="10" fill="#FFFFFF" fill-opacity="0.55" stroke="${primary}" stroke-opacity="0.22" stroke-width="1.5" />
        ${desksSvg}
        <rect x="256" y="42" width="68" height="76" rx="6" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-opacity="0.45" stroke-dasharray="4 3" />
      </svg>
    `;
  }

  function renderFloorPlanSvg(space) {
    const { bg, primary, accent } = space.palette;
    const zoneBoxes = space.zones.slice(0, 4).map((zone, idx) => {
      const coords = [
        { x: 24, y: 24, w: 230, h: 112 },
        { x: 268, y: 24, w: 188, h: 72 },
        { x: 268, y: 108, w: 188, h: 68 },
        { x: 24, y: 148, w: 230, h: 48 }
      ][idx];
      const isAccent = idx === 1;
      return `
        <g>
          <rect x="${coords.x}" y="${coords.y}" width="${coords.w}" height="${coords.h}" rx="6"
            fill="${isAccent ? accent : '#FFFFFF'}" fill-opacity="${isAccent ? '0.13' : '0.88'}"
            stroke="${isAccent ? accent : primary}" stroke-opacity="0.45" stroke-width="1.5" />
          <text x="${coords.x + 12}" y="${coords.y + 24}" font-family="Inter, sans-serif" font-size="11" font-weight="700" fill="${primary}">
            ${escapeHtml(zone)}
          </text>
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 480 220" width="100%" height="auto" role="img" aria-label="Architectural zone layout for ${escapeHtml(space.name)}">
        <rect width="480" height="220" rx="10" fill="${bg}" />
        <rect x="10" y="10" width="460" height="200" rx="8" fill="none" stroke="${primary}" stroke-opacity="0.3" stroke-width="2" />
        ${zoneBoxes}
      </svg>
    `;
  }

  // Filtering & Sorting
  function getFilteredSpaces() {
    const f = state.filters;
    const query = f.search.trim().toLowerCase();

    const enriched = SPACES.map((space) => ({
      ...space,
      match: computeSmartMatch(space, state.smartMatchProfile)
    }));

    const filtered = enriched.filter((space) => {
      if (f.segment !== 'all' && space.tier !== f.segment) return false;
      if (f.location !== 'all' && space.location !== f.location) return false;
      if (f.persons > 0 && space.personsMax < f.persons) return false;
      if (f.minArea > 0 && space.areaSqFt < f.minArea) return false;
      if (f.maxBudget < 700000 && space.monthlyPrice > f.maxBudget) return false;
      if (f.amenities.length > 0 && !f.amenities.every((a) => space.amenities.includes(a))) {
        return false;
      }
      if (query) {
        const haystack = `${space.name} ${space.location} ${space.address} ${space.highlights} ${space.tier}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (state.sortBy === 'recommended') {
        if (state.smartMatchProfile) {
          return (b.match?.score || 0) - (a.match?.score || 0);
        }
        return b.rating - a.rating;
      }
      if (state.sortBy === 'price-asc') return a.monthlyPrice - b.monthlyPrice;
      if (state.sortBy === 'price-desc') return b.monthlyPrice - a.monthlyPrice;
      if (state.sortBy === 'area-desc') return b.areaSqFt - a.areaSqFt;
      if (state.sortBy === 'capacity-desc') return b.personsMax - a.personsMax;
      if (state.sortBy === 'rating-desc') return b.rating - a.rating;
      return 0;
    });

    return filtered;
  }

  function renderFilterChips() {
    const chips = [];
    const f = state.filters;
    if (f.search.trim()) chips.push(`Query: "${escapeHtml(f.search.trim())}"`);
    if (f.segment !== 'all') chips.push(`Tier: ${tierLabel(f.segment)}`);
    if (f.location !== 'all') chips.push(escapeHtml(f.location));
    if (f.persons > 0) chips.push(`${f.persons}+ persons`);
    if (f.minArea > 0) chips.push(`${f.minArea.toLocaleString()}+ sq ft`);
    if (f.maxBudget < 700000) chips.push(`≤ ${formatCurrency(f.maxBudget)}/mo`);
    if (f.amenities.length > 0) chips.push(`${f.amenities.length} amenities`);

    els.activeFilterChips.innerHTML = chips
      .map((c) => `<span class="filter-chip">${c}</span>`)
      .join('');
  }

  function renderSpaces() {
    const spaces = getFilteredSpaces();
    els.resultsCount.textContent = String(spaces.length);
    renderFilterChips();

    if (spaces.length === 0) {
      els.spacesGrid.innerHTML = '';
      els.emptyState.classList.remove('hidden');
      return;
    }

    els.emptyState.classList.add('hidden');

    els.spacesGrid.innerHTML = spaces.map((space) => {
      const isCompared = state.compareIds.includes(space.id);
      const match = space.match;
      const isTopMatch = match && match.score >= 82;
      const scoreBadgeClass = !match
        ? ''
        : match.score >= 82
          ? 'badge-score-high'
          : match.score >= 62
            ? 'badge-score-mid'
            : 'badge-score-low';

      const matchBoxHtml = match
        ? `
          <div class="match-reasons-box ${match.score < 82 ? 'mid' : ''}">
            <strong>${match.score}% Smart Match</strong>
            <ul class="match-reasons-list">
              ${match.reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
              ${match.tradeoffs.map((t) => `<li>Trade-off: ${escapeHtml(t)}</li>`).join('')}
            </ul>
          </div>
        `
        : '';

      return `
        <article class="space-card ${isTopMatch ? 'is-top-match' : ''}" data-space-id="${space.id}">
          <div class="card-visual">
            ${renderCardVisualSvg(space)}
            <div class="card-visual-top">
              <span class="tier-pill">${tierLabel(space.tier)}</span>
              ${
                match
                  ? `<span class="badge ${scoreBadgeClass}">✦ ${match.score}% Match</span>`
                  : `<span class="rating-pill">★ ${space.rating.toFixed(1)} (${space.reviewCount})</span>`
              }
            </div>
            <div class="card-visual-bottom">
              <span class="availability-pill ${space.limited ? 'limited' : ''}">${escapeHtml(space.availability)}</span>
              <button type="button" class="compare-toggle ${isCompared ? 'active' : ''}" data-action="compare" data-id="${space.id}">
                ${isCompared ? '✓ Comparing' : '+ Compare'}
              </button>
            </div>
          </div>

          <div class="card-body">
            <div class="card-title-row">
              <div>
                <h3 class="card-title">${escapeHtml(space.name)}</h3>
                <p class="card-location">${escapeHtml(space.location)} · ${escapeHtml(space.address)}</p>
              </div>
            </div>

            <div class="card-specs">
              <div class="spec-cell">
                <span class="spec-label">Capacity</span>
                <span class="spec-value">${space.personsMin}–${space.personsMax} ppl</span>
              </div>
              <div class="spec-cell">
                <span class="spec-label">Area Size</span>
                <span class="spec-value">${space.areaSqFt.toLocaleString()} sq ft</span>
              </div>
              <div class="spec-cell">
                <span class="spec-label">Style</span>
                <span class="spec-value" style="text-transform:capitalize">${escapeHtml(space.workStyle)}</span>
              </div>
            </div>

            ${matchBoxHtml}

            <p style="font-size:0.84rem;color:var(--ink-muted)">${escapeHtml(space.highlights)}</p>

            <div class="card-amenities">
              ${space.amenities.slice(0, 4).map((a) => `<span class="amenity-tag">${escapeHtml(a)}</span>`).join('')}
              ${space.amenities.length > 4 ? `<span class="amenity-tag">+${space.amenities.length - 4} more</span>` : ''}
            </div>

            <div class="card-footer">
              <div class="price-block">
                <span class="price-main">${formatCurrency(space.monthlyPrice)}<small style="font-weight:500;font-size:0.75rem">/mo</small></span>
                <span class="price-sub">or ${formatCurrency(space.dayPassPrice)}/day pass</span>
              </div>
              <div class="card-actions">
                <button type="button" class="btn btn-outline btn-sm" data-action="detail" data-id="${space.id}">Details</button>
                <button type="button" class="btn btn-primary btn-sm" data-action="book" data-id="${space.id}">Book</button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // Render Filter Controls
  function initAmenitiesControls() {
    els.amenityCheckboxes.innerHTML = AMENITIES.map((amenity) => `
      <label class="check-item">
        <input type="checkbox" value="${escapeHtml(amenity)}" data-filter-amenity />
        <span>${escapeHtml(amenity)}</span>
      </label>
    `).join('');

    els.smAmenitiesGrid.innerHTML = AMENITIES.map((amenity) => `
      <label class="sm-amenity-pill">
        <input type="checkbox" value="${escapeHtml(amenity)}" name="smAmenity" />
        <span>${escapeHtml(amenity)}</span>
      </label>
    `).join('');
  }

  function syncFilterLabels() {
    const p = state.filters.persons;
    els.filterPersonsValue.textContent = p === 0 ? 'Any' : `${p}+ ppl`;

    const a = state.filters.minArea;
    els.filterAreaValue.textContent = a === 0 ? 'Any' : `${a.toLocaleString()}+ sq ft`;

    const b = state.filters.maxBudget;
    els.filterBudgetValue.textContent = b >= 700000 ? 'Any' : `≤ ${formatCurrency(b)}`;
  }

  function setSegment(segment) {
    state.filters.segment = segment;
    els.filterSegment.value = segment;
    els.navLinks.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.segment === segment);
    });
    renderSpaces();
  }

  function resetAllFilters() {
    state.filters = {
      search: '',
      segment: 'all',
      location: 'all',
      persons: 0,
      minArea: 0,
      maxBudget: 700000,
      amenities: []
    };
    els.heroSearchInput.value = '';
    els.heroPersonsInput.value = '';
    els.heroBudgetInput.value = '';
    els.filterSegment.value = 'all';
    els.filterLocation.value = 'all';
    els.filterPersons.value = '0';
    els.filterMinArea.value = '0';
    els.filterMaxBudget.value = '700000';
    els.amenityCheckboxes.querySelectorAll('input').forEach((cb) => {
      cb.checked = false;
    });
    els.navLinks.forEach((btn) => btn.classList.toggle('active', btn.dataset.segment === 'all'));
    syncFilterLabels();
    renderSpaces();
  }

  // Smart Match Profile UI
  function updateSmartMatchBanner() {
    const profile = state.smartMatchProfile;
    if (!profile) {
      els.matchStatusLabel.textContent = 'Ready to personalize';
      els.activeMatchProfileSummary.classList.add('hidden');
      els.activeMatchProfileSummary.innerHTML = '';
      els.clearMatchBtn.classList.add('hidden');
      return;
    }

    els.matchStatusLabel.textContent = 'Active ranking';
    const pills = [
      tierLabel(profile.orgType),
      `${profile.persons} ${Number(profile.persons) === 1 ? 'person' : 'people'}`,
      `${Number(profile.area).toLocaleString()} sq ft`,
      `≤ ${formatCurrency(profile.budget)}/mo`,
      profile.location === 'any' ? 'Any district' : profile.location
    ];
    if (profile.amenities.length > 0) {
      pills.push(`${profile.amenities.length} must-have amenities`);
    }

    els.activeMatchProfileSummary.innerHTML = pills
      .map((p) => `<span class="match-profile-pill">${escapeHtml(p)}</span>`)
      .join('');
    els.activeMatchProfileSummary.classList.remove('hidden');
    els.clearMatchBtn.classList.remove('hidden');
  }

  // Comparison Tray & Modal
  function toggleCompare(spaceId) {
    const idx = state.compareIds.indexOf(spaceId);
    if (idx >= 0) {
      state.compareIds.splice(idx, 1);
    } else {
      if (state.compareIds.length >= 3) {
        showToast('You can compare up to 3 spaces side-by-side.');
        return;
      }
      state.compareIds.push(spaceId);
    }
    renderCompareBar();
    renderSpaces();
  }

  function renderCompareBar() {
    if (state.compareIds.length === 0) {
      els.compareBar.classList.add('hidden');
      return;
    }
    els.compareBar.classList.remove('hidden');
    els.compareCount.textContent = String(state.compareIds.length);
    els.comparePills.innerHTML = state.compareIds.map((id) => {
      const space = SPACES.find((s) => s.id === id);
      if (!space) return '';
      return `
        <span class="compare-pill">
          ${escapeHtml(space.name)}
          <button type="button" data-remove-compare="${id}" aria-label="Remove ${escapeHtml(space.name)}">✕</button>
        </span>
      `;
    }).join('');
  }

  function openCompareModal() {
    if (state.compareIds.length < 2) {
      showToast('Select at least 2 spaces to compare side-by-side.');
      return;
    }
    const items = state.compareIds.map((id) => {
      const s = SPACES.find((x) => x.id === id);
      return { ...s, match: computeSmartMatch(s, state.smartMatchProfile) };
    });

    const rows = [
      { label: 'Tier', render: (s) => tierLabel(s.tier) },
      { label: 'District', render: (s) => escapeHtml(s.location) },
      { label: 'Smart Match Score', render: (s) => s.match ? `<strong>${s.match.score}%</strong>` : 'Run Smart Match' },
      { label: 'Capacity (Persons)', render: (s) => `${s.personsMin}–${s.personsMax} people` },
      { label: 'Area Size', render: (s) => `${s.areaSqFt.toLocaleString()} sq ft` },
      { label: 'Sq Ft / Max Person', render: (s) => `${Math.round(s.areaSqFt / s.personsMax)} sq ft/person` },
      { label: 'Monthly Price', render: (s) => `<strong>${formatCurrency(s.monthlyPrice)}/mo</strong>` },
      { label: 'Day Pass', render: (s) => `${formatCurrency(s.dayPassPrice)}/day` },
      { label: 'Work Style', render: (s) => `<span style="text-transform:capitalize">${escapeHtml(s.workStyle)}</span>` },
      { label: 'Member Rating', render: (s) => `★ ${s.rating.toFixed(1)} (${s.reviewCount})` }
    ];

    const amenityRows = AMENITIES.map((a) => ({
      label: a,
      render: (s) => s.amenities.includes(a)
        ? '<span style="color:var(--emerald);font-weight:700">✓ Included</span>'
        : '<span style="color:var(--ink-subtle)">—</span>'
    }));

    els.compareModalBody.innerHTML = `
      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th>Specification</th>
              ${items.map((s) => `
                <th>
                  <div style="font-size:1rem">${escapeHtml(s.name)}</div>
                  <div style="margin-top:8px">
                    <button type="button" class="btn btn-primary btn-sm" data-action="book" data-id="${s.id}">Book Space</button>
                  </div>
                </th>
              `).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows.map((r) => `
              <tr>
                <th>${r.label}</th>
                ${items.map((s) => `<td>${r.render(s)}</td>`).join('')}
              </tr>
            `).join('')}
            ${amenityRows.map((r) => `
              <tr>
                <th>${escapeHtml(r.label)}</th>
                ${items.map((s) => `<td>${r.render(s)}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    openModal('compareModal');
  }

  // Space Detail Modal & Pricing Calculator
  function getTermPricing(space, term) {
    if (term === 'daily') {
      return { unitLabel: 'Day Pass', monthlyEquiv: space.dayPassPrice, total: space.dayPassPrice, discountLabel: 'Flexible daily rate' };
    }
    if (term === 'monthly') {
      return { unitLabel: 'Monthly Flexible', monthlyEquiv: space.monthlyPrice, total: space.monthlyPrice, discountLabel: 'Cancel with 30 days notice' };
    }
    if (term === '6m') {
      const discounted = space.monthlyPrice * 0.92;
      return { unitLabel: '6-Month Term', monthlyEquiv: discounted, total: discounted * 6, discountLabel: '8% term savings' };
    }
    const discounted = space.monthlyPrice * 0.85;
    return { unitLabel: '12-Month Term', monthlyEquiv: discounted, total: discounted * 12, discountLabel: '15% annual savings' };
  }

  function openDetailModal(spaceId) {
    const space = SPACES.find((s) => s.id === spaceId);
    if (!space) return;
    state.activeDetailSpaceId = spaceId;
    state.activeDetailTerm = 'monthly';

    const match = computeSmartMatch(space, state.smartMatchProfile);

    els.detailBadges.innerHTML = `
      <span class="badge badge-tier">${tierLabel(space.tier)}</span>
      <span class="badge ${space.limited ? 'badge-score-mid' : 'badge-score-high'}">${escapeHtml(space.availability)}</span>
      ${match ? `<span class="badge badge-smart">✦ ${match.score}% Smart Match</span>` : ''}
    `;
    els.detailModalTitle.textContent = space.name;
    els.detailLocationSub.textContent = `${space.location} · ${space.address} · ★ ${space.rating.toFixed(1)} (${space.reviewCount} reviews)`;

    renderDetailBody(space, match);
    openModal('detailModal');
  }

  function renderDetailBody(space, match) {
    const termPricing = getTermPricing(space, state.activeDetailTerm);
    const perPersonMonthly = Math.round(termPricing.monthlyEquiv / space.personsMax);
    const isCompared = state.compareIds.includes(space.id);

    els.detailModalBody.innerHTML = `
      <div class="detail-grid">
        <div>
          <div class="floorplan-box">
            <div class="floorplan-header">
              <strong>Architectural Zone Layout</strong>
              <span>${space.areaSqFt.toLocaleString()} sq ft · ${space.personsMin}–${space.personsMax} persons</span>
            </div>
            ${renderFloorPlanSvg(space)}
          </div>

          <div class="detail-specs-grid">
            <div class="detail-spec-card">
              <span class="spec-label">Capacity</span>
              <div class="spec-value">${space.personsMin}–${space.personsMax} People</div>
            </div>
            <div class="detail-spec-card">
              <span class="spec-label">Total Floor Area</span>
              <div class="spec-value">${space.areaSqFt.toLocaleString()} sq ft (${Math.round(space.areaSqFt / space.personsMax)} sq ft/seat)</div>
            </div>
            <div class="detail-spec-card">
              <span class="spec-label">Ceiling &amp; Daylight</span>
              <div class="spec-value">${escapeHtml(space.ceilingHeight)} · ${escapeHtml(space.naturalLight)}</div>
            </div>
            <div class="detail-spec-card">
              <span class="spec-label">Work Environment</span>
              <div class="spec-value" style="text-transform:capitalize">${escapeHtml(space.workStyle)}</div>
            </div>
          </div>

          <p style="font-size:0.9rem;color:var(--ink-muted)">${escapeHtml(space.highlights)}</p>

          <h3 class="detail-section-title">Included Amenities (${space.amenities.length})</h3>
          <div class="amenities-list-grid">
            ${space.amenities.map((a) => `<div class="amenity-included">${escapeHtml(a)}</div>`).join('')}
          </div>

          <h3 class="detail-section-title">Member Reviews</h3>
          ${space.reviews.map((r) => `
            <div class="review-card">
              <div class="review-meta">
                <strong>${escapeHtml(r.author)} · ${escapeHtml(r.role)}</strong>
                <span>★ ${r.score.toFixed(1)}</span>
              </div>
              <p>${escapeHtml(r.text)}</p>
            </div>
          `).join('')}
        </div>

        <div>
          <div class="pricing-box">
            <h3>Transparent Pricing Calculator</h3>
            <p style="font-size:0.82rem;color:var(--ink-muted);margin-top:3px">Select lease flexibility to preview savings.</p>

            <div class="term-tabs" role="group" aria-label="Lease term options">
              <button type="button" class="term-tab ${state.activeDetailTerm === 'daily' ? 'active' : ''}" data-term="daily">Day Pass</button>
              <button type="button" class="term-tab ${state.activeDetailTerm === 'monthly' ? 'active' : ''}" data-term="monthly">Monthly</button>
              <button type="button" class="term-tab ${state.activeDetailTerm === '6m' ? 'active' : ''}" data-term="6m">6 Mos (-8%)</button>
              <button type="button" class="term-tab ${state.activeDetailTerm === '12m' ? 'active' : ''}" data-term="12m">12 Mos (-15%)</button>
            </div>

            <div class="price-summary-line">
              <span>Plan</span>
              <strong>${termPricing.unitLabel}</strong>
            </div>
            <div class="price-summary-line">
              <span>Rate</span>
              <span>${formatCurrency(termPricing.monthlyEquiv)}${state.activeDetailTerm === 'daily' ? '/day' : '/month'}</span>
            </div>
            <div class="price-summary-line">
              <span>Cost per max seat</span>
              <span>${state.activeDetailTerm === 'daily' ? formatCurrency(space.dayPassPrice / space.personsMax) + '/day' : formatCurrency(perPersonMonthly) + '/mo'}</span>
            </div>
            <div class="price-summary-line">
              <span>Terms</span>
              <span style="color:var(--emerald);font-weight:600">${termPricing.discountLabel}</span>
            </div>
            <div class="price-summary-total">
              <span>Estimated Commitment</span>
              <span>${formatCurrency(termPricing.total)}</span>
            </div>

            <div style="display:grid;gap:9px;margin-top:16px">
              <button type="button" class="btn btn-primary btn-full" id="detailBookNowBtn">Book This Space</button>
              <button type="button" class="btn btn-accent btn-full" id="detailTourBtn">Schedule a Guided Tour</button>
              <button type="button" class="btn btn-outline btn-full" id="detailCompareBtn">
                ${isCompared ? '✓ Added to Comparison' : '+ Add to Side-by-Side Compare'}
              </button>
            </div>
          </div>

          ${match ? `
            <div class="match-reasons-box ${match.score < 82 ? 'mid' : ''}" style="margin-top:16px">
              <strong>✦ Why Smart Match scored this ${match.score}%</strong>
              <ul class="match-reasons-list">
                ${match.reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
                ${match.tradeoffs.map((t) => `<li>Trade-off: ${escapeHtml(t)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    els.detailModalBody.querySelectorAll('.term-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeDetailTerm = btn.dataset.term;
        renderDetailBody(space, match);
      });
    });

    document.getElementById('detailBookNowBtn').addEventListener('click', () => {
      closeModal('detailModal');
      openBookingModal(space.id, 'instant');
    });

    document.getElementById('detailTourBtn').addEventListener('click', () => {
      closeModal('detailModal');
      openBookingModal(space.id, 'tour');
    });

    document.getElementById('detailCompareBtn').addEventListener('click', () => {
      toggleCompare(space.id);
      renderDetailBody(space, match);
    });
  }

  // Booking Flow
  function openBookingModal(spaceId, mode = 'instant') {
    const space = SPACES.find((s) => s.id === spaceId);
    if (!space) return;
    state.activeBookingSpaceId = spaceId;
    state.activeBookingMode = mode;

    els.bookingSpaceTierBadge.textContent = `${tierLabel(space.tier)} Workspace`;
    els.bookingModalTitle.textContent = space.name;
    els.bookingSpaceMeta.textContent = `${space.location} · ${space.personsMin}–${space.personsMax} persons · ${space.areaSqFt.toLocaleString()} sq ft`;

    renderBookingForm(space);
    openModal('bookingModal');
  }

  function renderBookingForm(space) {
    const isTour = state.activeBookingMode === 'tour';
    const defaultDate = new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0];
    const defaultTeam = state.smartMatchProfile?.persons || Math.min(space.personsMax, Math.max(space.personsMin, state.filters.persons || space.personsMin));

    els.bookingModalBody.innerHTML = `
      <div class="booking-mode-switch">
        <button type="button" class="mode-card ${!isTour ? 'active' : ''}" data-book-mode="instant">
          <strong>Instant Space Booking</strong>
          <span>Lock in your start date, term &amp; optional add-ons</span>
        </button>
        <button type="button" class="mode-card ${isTour ? 'active' : ''}" data-book-mode="tour">
          <strong>Book a Guided Tour</strong>
          <span>Free 30-min walkthrough with an on-site specialist</span>
        </button>
      </div>

      <form id="bookingForm">
        <div class="form-grid-2">
          <div class="form-field">
            <label for="bkName">Full Name</label>
            <input id="bkName" type="text" required placeholder="Alex Morgan" />
          </div>
          <div class="form-field">
            <label for="bkEmail">Work Email</label>
            <input id="bkEmail" type="email" required placeholder="alex@company.com" />
          </div>
          <div class="form-field">
            <label for="bkCompany">Company / Organization</label>
            <input id="bkCompany" type="text" placeholder="Optional for individuals" />
          </div>
          <div class="form-field">
            <label for="bkHeadcount">Expected Team Size</label>
            <input id="bkHeadcount" type="number" min="1" max="${space.personsMax}" value="${Math.min(space.personsMax, defaultTeam)}" required />
          </div>
          <div class="form-field">
            <label for="bkDate">${isTour ? 'Preferred Tour Date' : 'Move-In / Start Date'}</label>
            <input id="bkDate" type="date" value="${defaultDate}" min="${defaultDate}" required />
          </div>
          ${isTour ? `
            <div class="form-field">
              <label for="bkTourTime">Tour Time Slot</label>
              <select id="bkTourTime" class="input-select">
                <option value="10:00 AM">10:00 AM (Morning Walkthrough)</option>
                <option value="1:30 PM">1:30 PM (Afternoon Walkthrough)</option>
                <option value="4:00 PM">4:00 PM (Late Afternoon)</option>
              </select>
            </div>
          ` : `
            <div class="form-field">
              <label for="bkTerm">Booking Term</label>
              <select id="bkTerm" class="input-select">
                <option value="daily">Day Pass (${formatCurrency(space.dayPassPrice)}/day)</option>
                <option value="monthly" selected>Monthly Flexible (${formatCurrency(space.monthlyPrice)}/mo)</option>
                <option value="6m">6-Month Commitment (-8%)</option>
                <option value="12m">12-Month Commitment (-15%)</option>
              </select>
            </div>
          `}
        </div>

        ${!isTour ? `
          <div class="form-field mt-16">
            <label>Optional Workspace Add-Ons</label>
            <div class="addons-grid">
              ${ADDONS.map((addon) => `
                <label class="addon-option">
                  <span>
                    <input type="checkbox" name="bkAddon" value="${addon.id}" />
                    ${escapeHtml(addon.label)}
                  </span>
                  <strong data-addon-price="${addon.id}">+${formatCurrency(addon.monthly)}/mo</strong>
                </label>
              `).join('')}
            </div>
          </div>

          <div class="pricing-box mt-16" id="bkSummaryBox"></div>
        ` : `
          <div class="form-field mt-16">
            <label for="bkNotes">Tour Questions or Setup Needs</label>
            <textarea id="bkNotes" rows="2" placeholder="e.g., Need to check server rack ventilation or nearby transit..."></textarea>
          </div>
        `}

        <div class="modal-footer">
          <button type="button" class="btn btn-outline" data-close="bookingModal">Cancel</button>
          <button type="submit" class="btn ${isTour ? 'btn-accent' : 'btn-primary'}">
            ${isTour ? 'Confirm Guided Tour' : 'Confirm Workspace Booking'}
          </button>
        </div>
      </form>
    `;

    els.bookingModalBody.querySelectorAll('[data-book-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeBookingMode = btn.dataset.bookMode;
        renderBookingForm(space);
      });
    });

    const updateBookingTotal = () => {
      if (isTour) return;
      const term = document.getElementById('bkTerm').value;
      const base = getTermPricing(space, term);
      const checkedAddonIds = Array.from(document.querySelectorAll('input[name="bkAddon"]:checked')).map((el) => el.value);

      ADDONS.forEach((a) => {
        const priceEl = document.querySelector(`[data-addon-price="${a.id}"]`);
        if (priceEl) {
          priceEl.textContent = term === 'daily'
            ? (a.daily > 0 ? `+${formatCurrency(a.daily)}/day` : 'Monthly only')
            : `+${formatCurrency(a.monthly)}/mo`;
        }
      });

      const addonTotal = checkedAddonIds.reduce((sum, id) => {
        const found = ADDONS.find((a) => a.id === id);
        if (!found) return sum;
        return sum + (term === 'daily' ? found.daily : found.monthly);
      }, 0);

      const firstPeriodTotal = base.monthlyEquiv + addonTotal;
      document.getElementById('bkSummaryBox').innerHTML = `
        <div class="price-summary-line">
          <span>Base Space (${base.unitLabel})</span>
          <span>${formatCurrency(base.monthlyEquiv)}${term === 'daily' ? '/day' : '/mo'}</span>
        </div>
        <div class="price-summary-line">
          <span>Selected Add-Ons (${checkedAddonIds.length})</span>
          <span>${formatCurrency(addonTotal)}${term === 'daily' ? '/day' : '/mo'}</span>
        </div>
        <div class="price-summary-total">
          <span>Due on Start Date</span>
          <span>${formatCurrency(firstPeriodTotal)}</span>
        </div>
      `;
    };

    if (!isTour) {
      updateBookingTotal();
      document.getElementById('bkTerm').addEventListener('change', updateBookingTotal);
      document.querySelectorAll('input[name="bkAddon"]').forEach((cb) => cb.addEventListener('change', updateBookingTotal));
    }

    document.getElementById('bookingForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const refId = 'WA-' + Math.random().toString(36).substring(2, 7).toUpperCase();
      const name = document.getElementById('bkName').value.trim();
      const email = document.getElementById('bkEmail').value.trim();
      const company = document.getElementById('bkCompany').value.trim() || 'Independent';
      const headcount = Number(document.getElementById('bkHeadcount').value);
      const startDate = document.getElementById('bkDate').value;

      let summaryLabel = '';
      let totalDue = 0;

      if (isTour) {
        const slot = document.getElementById('bkTourTime').value;
        summaryLabel = `Guided Tour · ${startDate} at ${slot}`;
      } else {
        const term = document.getElementById('bkTerm').value;
        const base = getTermPricing(space, term);
        const checkedAddonIds = Array.from(document.querySelectorAll('input[name="bkAddon"]:checked')).map((el) => el.value);
        const addonTotal = checkedAddonIds.reduce((sum, id) => {
          const found = ADDONS.find((a) => a.id === id);
          return sum + (found ? (term === 'daily' ? found.daily : found.monthly) : 0);
        }, 0);
        totalDue = Math.round(base.monthlyEquiv + addonTotal);
        summaryLabel = `${base.unitLabel} starting ${startDate}`;
      }

      const record = {
        refId,
        type: isTour ? 'tour' : 'booking',
        spaceId: space.id,
        spaceName: space.name,
        location: space.location,
        name,
        email,
        company,
        headcount,
        summaryLabel,
        totalDue,
        createdAt: new Date().toLocaleDateString()
      };

      state.bookings.unshift(record);
      saveBookings();

      els.bookingModalBody.innerHTML = `
        <div class="booking-confirm-box">
          <div class="confirm-icon">✓</div>
          <h3>${isTour ? 'Guided Tour Scheduled!' : 'Workspace Booking Confirmed!'}</h3>
          <p style="color:var(--ink-muted);margin:8px auto 16px;max-width:46ch">
            Reference <strong>${refId}</strong> has been reserved for <strong>${escapeHtml(space.name)}</strong> (${escapeHtml(summaryLabel)}).
            A calendar invite and floor access packet were prepared for <strong>${escapeHtml(email)}</strong>.
          </p>
          <div class="pricing-box" style="text-align:left;max-width:440px;margin:0 auto 18px">
            <div class="price-summary-line"><span>Organization</span><strong>${escapeHtml(company)}</strong></div>
            <div class="price-summary-line"><span>Team Size</span><span>${headcount} ${headcount === 1 ? 'person' : 'people'}</span></div>
            <div class="price-summary-line"><span>District</span><span>${escapeHtml(space.location)}</span></div>
            ${!isTour ? `<div class="price-summary-total"><span>Total Reserved</span><span>${formatCurrency(totalDue)}</span></div>` : ''}
          </div>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
            <button type="button" class="btn btn-outline" id="viewAllBookingsAfterConfirm">View My Bookings</button>
            <button type="button" class="btn btn-primary" data-close="bookingModal">Done</button>
          </div>
        </div>
      `;

      document.getElementById('viewAllBookingsAfterConfirm').addEventListener('click', () => {
        closeModal('bookingModal');
        openMyBookingsModal();
      });
    });
  }

  function openMyBookingsModal() {
    if (state.bookings.length === 0) {
      els.myBookingsBody.innerHTML = `
        <div class="empty-state" style="padding:36px 20px">
          <h3>No bookings or tours yet</h3>
          <p>Select any workspace and click <strong>Book</strong> or <strong>Schedule a Guided Tour</strong> to reserve it here.</p>
        </div>
      `;
    } else {
      els.myBookingsBody.innerHTML = state.bookings.map((b) => `
        <div class="booking-record">
          <div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
              <span class="badge ${b.type === 'tour' ? 'badge-smart' : 'badge-score-high'}">
                ${b.type === 'tour' ? 'Guided Tour' : 'Confirmed Booking'}
              </span>
              <strong style="font-size:0.84rem;color:var(--ink-muted)">${escapeHtml(b.refId)}</strong>
            </div>
            <h3 style="font-size:1.02rem">${escapeHtml(b.spaceName)}</h3>
            <p style="font-size:0.84rem;color:var(--ink-muted)">
              ${escapeHtml(b.location)} · ${escapeHtml(b.summaryLabel)} · ${b.headcount} ${b.headcount === 1 ? 'person' : 'people'}
            </p>
          </div>
          <div style="display:flex;align-items:center;gap:10px">
            ${b.totalDue > 0 ? `<strong>${formatCurrency(b.totalDue)}</strong>` : '<span style="color:var(--emerald);font-weight:700">Free Tour</span>'}
            <button type="button" class="btn btn-outline btn-sm" data-cancel-booking="${escapeHtml(b.refId)}">Cancel</button>
          </div>
        </div>
      `).join('');

      els.myBookingsBody.querySelectorAll('[data-cancel-booking]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ref = btn.dataset.cancelBooking;
          state.bookings = state.bookings.filter((b) => b.refId !== ref);
          saveBookings();
          openMyBookingsModal();
          showToast(`Cancelled reservation ${ref}`);
        });
      });
    }
    openModal('myBookingsModal');
  }

  // Modal Helpers
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
    const anyOpen = document.querySelector('.modal-backdrop:not(.hidden)');
    if (!anyOpen) {
      document.body.style.overflow = '';
    }
  }

  function openSmartMatchWizard() {
    if (state.smartMatchProfile) {
      document.getElementById('smOrgType').value = state.smartMatchProfile.orgType;
      document.getElementById('smLocation').value = state.smartMatchProfile.location;
      document.getElementById('smPersons').value = state.smartMatchProfile.persons;
      document.getElementById('smArea').value = state.smartMatchProfile.area;
      document.getElementById('smBudget').value = state.smartMatchProfile.budget;
      document.getElementById('smWorkStyle').value = state.smartMatchProfile.workStyle;
    } else if (state.filters.persons > 0) {
      document.getElementById('smPersons').value = state.filters.persons;
    }
    openModal('smartMatchModal');
  }

  // Event Binding
  function bindEvents() {
    // Segment tabs
    els.navLinks.forEach((btn) => {
      btn.addEventListener('click', () => setSegment(btn.dataset.segment));
    });

    els.filterSegment.addEventListener('change', (e) => setSegment(e.target.value));

    els.filterLocation.addEventListener('change', (e) => {
      state.filters.location = e.target.value;
      renderSpaces();
    });

    els.filterPersons.addEventListener('input', (e) => {
      state.filters.persons = Number(e.target.value);
      syncFilterLabels();
      renderSpaces();
    });

    els.filterMinArea.addEventListener('input', (e) => {
      state.filters.minArea = Number(e.target.value);
      syncFilterLabels();
      renderSpaces();
    });

    els.filterMaxBudget.addEventListener('input', (e) => {
      state.filters.maxBudget = Number(e.target.value);
      syncFilterLabels();
      renderSpaces();
    });

    els.amenityCheckboxes.addEventListener('change', () => {
      state.filters.amenities = Array.from(els.amenityCheckboxes.querySelectorAll('input:checked')).map((i) => i.value);
      renderSpaces();
    });

    els.heroSearchInput.addEventListener('input', (e) => {
      state.filters.search = e.target.value;
      renderSpaces();
    });

    els.heroMatchBtn.addEventListener('click', () => {
      state.filters.search = els.heroSearchInput.value;
      const p = Number(els.heroPersonsInput.value);
      const b = Number(els.heroBudgetInput.value);
      if (p > 0) {
        state.filters.persons = Math.min(100, p);
        els.filterPersons.value = String(state.filters.persons);
      }
      if (b > 0) {
        state.filters.maxBudget = Math.min(700000, Math.max(5000, b));
        els.filterMaxBudget.value = String(state.filters.maxBudget);
      }
      syncFilterLabels();
      renderSpaces();
      document.querySelector('.catalog-section').scrollIntoView({ behavior: 'smooth' });
    });

    els.sortSelect.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderSpaces();
    });

    els.resetFiltersBtn.addEventListener('click', resetAllFilters);
    els.emptyResetBtn.addEventListener('click', resetAllFilters);

    els.emptySmartMatchBtn.addEventListener('click', () => {
      const preservedPersons = state.filters.persons || 8;
      const preservedBudget = state.filters.maxBudget < 700000 ? state.filters.maxBudget : 95000;
      const preservedArea = state.filters.minArea || preservedPersons * 100;
      const preservedAmenities = [...state.filters.amenities];
      const preservedLocation = state.filters.location === 'all' ? 'any' : state.filters.location;

      resetAllFilters();
      state.smartMatchProfile = {
        orgType: preservedPersons === 1 ? 'individual' : preservedPersons >= 25 ? 'enterprise' : 'startup',
        location: preservedLocation,
        persons: preservedPersons,
        area: preservedArea,
        budget: preservedBudget,
        workStyle: 'any',
        amenities: preservedAmenities
      };
      state.sortBy = 'recommended';
      els.sortSelect.value = 'recommended';
      updateSmartMatchBanner();
      renderSpaces();
      showToast('Showing closest Smart Match recommendations across all districts.');
    });

    // Smart Match triggers
    els.openSmartMatchBtn.addEventListener('click', openSmartMatchWizard);
    els.heroOpenWizardBtn.addEventListener('click', openSmartMatchWizard);

    els.clearMatchBtn.addEventListener('click', () => {
      state.smartMatchProfile = null;
      updateSmartMatchBanner();
      renderSpaces();
      showToast('Smart Match ranking cleared.');
    });

    els.smartMatchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const selectedAmenities = Array.from(document.querySelectorAll('input[name="smAmenity"]:checked')).map((el) => el.value);
      state.smartMatchProfile = {
        orgType: document.getElementById('smOrgType').value,
        location: document.getElementById('smLocation').value,
        persons: Number(document.getElementById('smPersons').value),
        area: Number(document.getElementById('smArea').value),
        budget: Number(document.getElementById('smBudget').value),
        workStyle: document.getElementById('smWorkStyle').value,
        amenities: selectedAmenities
      };

      // Reset restrictive sidebar filters so Smart Match can rank all candidates cleanly
      resetAllFilters();
      state.sortBy = 'recommended';
      els.sortSelect.value = 'recommended';
      updateSmartMatchBanner();
      renderSpaces();
      closeModal('smartMatchModal');
      document.querySelector('.catalog-section').scrollIntoView({ behavior: 'smooth' });
      showToast('Spaces scored and ranked by Smart Match!');
    });

    // Space Grid delegation
    els.spacesGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === 'detail') openDetailModal(id);
      if (action === 'book') openBookingModal(id, 'instant');
      if (action === 'compare') toggleCompare(id);
    });

    // Compare Tray & Modal
    els.comparePills.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-compare]');
      if (btn) toggleCompare(btn.dataset.removeCompare);
    });

    els.clearCompareBtn.addEventListener('click', () => {
      state.compareIds = [];
      renderCompareBar();
      renderSpaces();
    });

    els.openCompareModalBtn.addEventListener('click', openCompareModal);

    els.compareModalBody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action="book"]');
      if (btn) {
        closeModal('compareModal');
        openBookingModal(btn.dataset.id, 'instant');
      }
    });

    // My Bookings
    els.openBookingsBtn.addEventListener('click', openMyBookingsModal);

    // Generic Modal Close handlers
    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('[data-close]');
      if (closeBtn) {
        closeModal(closeBtn.dataset.close);
        return;
      }
      if (e.target.classList.contains('modal-backdrop')) {
        closeModal(e.target.id);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach((m) => closeModal(m.id));
      }
    });
  }

  // Initialize App
  initAmenitiesControls();
  syncFilterLabels();
  updateBookingsBadge();
  updateSmartMatchBanner();
  bindEvents();
  renderSpaces();
})();
