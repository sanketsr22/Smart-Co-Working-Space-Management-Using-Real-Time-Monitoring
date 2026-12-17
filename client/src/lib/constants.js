export const AMENITIES = [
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

export const CITIES = ['Bengaluru', 'Mumbai', 'Delhi NCR', 'Hyderabad', 'Pune'];

export const LOCATIONS = [
  'Koramangala Tech Hub, Bengaluru',
  'Indiranagar 100ft Rd, Bengaluru',
  'Bandra-Kurla Complex (BKC), Mumbai',
  'Lower Parel Business District, Mumbai',
  'Cyber Hub, Gurugram (Delhi NCR)',
  'Connaught Place, New Delhi',
  'HITEC City, Hyderabad',
  'Baner IT Park, Pune'
];

export const ADDONS = [
  { id: 'parking', label: 'Reserved Basement Parking (2 cars / 4 two-wheelers)', monthly: 4500, daily: 350 },
  { id: 'vlan', label: 'Dedicated Private VLAN & Static IP', monthly: 6000, daily: 0 },
  { id: 'catering', label: 'Team Chai, Coffee & Lunch Credits', monthly: 9500, daily: 650 },
  { id: 'boardroom', label: '10 Extra Boardroom Hours', monthly: 5500, daily: 1200 }
];

export function formatCurrency(num) {
  return '₹' + Math.round(Number(num) || 0).toLocaleString('en-IN');
}

export function tierLabel(tier) {
  if (tier === 'individual') return 'Individual';
  if (tier === 'startup') return 'Startup';
  return 'Enterprise';
}

const COMPANY_IMAGE_MAP = {
  solis: '/images/companies/solis.jpg',
  atelier: '/images/companies/atelier.jpg',
  meridian: '/images/companies/meridian.jpg',
  foundry: '/images/companies/foundry.jpg',
  northgate: '/images/companies/northgate.jpg',
  nexus: '/images/companies/nexus.jpg',
  harborwork: '/images/companies/harborwork.jpg'
};

export function getCompanyImage(space) {
  if (space?.imageUrl) return space.imageUrl;
  const brand = String(space?.providerName || '').toLowerCase();
  const match = Object.keys(COMPANY_IMAGE_MAP).find((key) => brand.includes(key));
  return match ? COMPANY_IMAGE_MAP[match] : '/images/companies/foundry.jpg';
}

export const SEGMENT_CONTENT = {
  all: {
    eyebrow: 'Co-Working Spaces in India',
    headline: 'Find and book a workspace that fits your team.',
    subtitle:
      'Browse spaces across Bengaluru, Mumbai, Delhi NCR, Hyderabad, and Pune. Filter by seats, area, budget, and amenities.',
    searchPlaceholder: 'e.g., Bengaluru, Mumbai, Pune...',
    personsPlaceholder: 'e.g., 10',
    budgetPlaceholder: 'e.g., 90000',
    stats: [
      { bold: '50', label: 'Spaces' },
      { bold: '1 – 120', label: 'Seats' },
      { bold: '140 – 8,500', label: 'Sq Ft' },
      { bold: '₹8,500+', label: '/ month' }
    ],
    catalogHeading: 'All Co-Working Spaces',
    catalogSubheading: 'Solo desks, startup suites, and enterprise floors across five cities.',
    highlights: [
      { title: 'Five Indian Cities', desc: 'Bengaluru, Mumbai, Delhi NCR, Hyderabad, and Pune' },
      { title: 'Smart Match', desc: 'Ranks spaces based on size, budget, and needs' },
      { title: 'Live Availability', desc: 'Shows open desks, suites, and time slots' },
      { title: 'Booking Updates', desc: 'Get email and SMS alerts when owners reply' }
    ],
    smartMatchTitle: 'Not sure where to start?',
    smartMatchPitch:
      'Tell us your team size, monthly ₹ budget, and what perks matter most — we will line up the closest spaces for you.',
    smartMatchDefaults: { orgType: 'startup', persons: 10, area: 1200, budget: 95000, workStyle: 'any' }
  },
  individual: {
    eyebrow: 'For Freelancers & Remote Workers',
    headline: 'Quiet desks and focus pods for solo work.',
    subtitle:
      'Book a single desk or day pass with reliable Wi-Fi, power backup, phone booths, and filter coffee or chai.',
    searchPlaceholder: 'e.g., Koramangala, Indiranagar, BKC...',
    personsPlaceholder: '1 – 3',
    budgetPlaceholder: 'e.g., 15000',
    stats: [
      { bold: '16', label: 'Solo Spaces' },
      { bold: '1 – 3', label: 'Seats' },
      { bold: '140 – 210', label: 'Sq Ft' },
      { bold: '₹600+', label: '/ day' }
    ],
    catalogHeading: 'Solo Desks & Focus Pods',
    catalogSubheading: 'Day passes and monthly desks for independent work.',
    highlights: [
      { title: 'Day & Monthly Passes', desc: 'Book for a day or month without long leases' },
      { title: 'Phone Booths', desc: 'Quiet booths for video and client calls' },
      { title: 'Coffee & Chai', desc: 'Pantry access included with your desk' },
      { title: '24/7 Entry', desc: 'Keycard access when you work late' }
    ],
    smartMatchTitle: 'Find a calm desk close to you.',
    smartMatchPitch:
      'Share your city, monthly budget (₹8,500–₹16,500), and how you like to work to discover quiet solo spots.',
    smartMatchDefaults: { orgType: 'individual', persons: 1, area: 150, budget: 15000, workStyle: 'focus' }
  },
  startup: {
    eyebrow: 'For Startups & Small Teams',
    headline: 'Private team suites ready to move in.',
    subtitle:
      'Get lockable rooms for 2 to 28 people with meeting rooms, whiteboards, fast Wi-Fi, and clear monthly pricing.',
    searchPlaceholder: 'e.g., Koramangala, HITEC City, Baner...',
    personsPlaceholder: 'e.g., 12',
    budgetPlaceholder: 'e.g., 95000',
    stats: [
      { bold: '18', label: 'Startup Suites' },
      { bold: '2 – 28', label: 'Seats' },
      { bold: '520 – 2,650', label: 'Sq Ft' },
      { bold: '₹42,000+', label: '/ month' }
    ],
    catalogHeading: 'Startup Suites & Team Offices',
    catalogSubheading: 'Private team spaces with meeting rooms and flexible terms.',
    highlights: [
      { title: 'Ready to Move In', desc: 'Desks, chairs, and fiber internet already set up' },
      { title: 'Meeting Rooms', desc: 'Glass huddle rooms for team standups' },
      { title: 'Flexible Terms', desc: 'Monthly plans or 8% off on 6-month stays' },
      { title: 'Event Spaces', desc: 'Shared demo areas for workshops and meetups' }
    ],
    smartMatchTitle: 'Find a suite your team can grow into.',
    smartMatchPitch:
      'Add your headcount, space needs, and monthly ₹ budget to see private suites with room to expand.',
    smartMatchDefaults: { orgType: 'startup', persons: 12, area: 1400, budget: 95000, workStyle: 'collaborative' }
  },
  enterprise: {
    eyebrow: 'For Enterprises & Larger Teams',
    headline: 'Full office floors for 25 to 120 people.',
    subtitle:
      'Private corporate wings with dedicated networks, reception desks, boardrooms, and parking across major hubs.',
    searchPlaceholder: 'e.g., BKC Mumbai, Connaught Place, HITEC...',
    personsPlaceholder: 'e.g., 50',
    budgetPlaceholder: 'e.g., 500000',
    stats: [
      { bold: '16', label: 'Enterprise Floors' },
      { bold: '25 – 120', label: 'Seats' },
      { bold: '4,800 – 8,500', label: 'Sq Ft' },
      { bold: '15% Off', label: '12-month plan' }
    ],
    catalogHeading: 'Enterprise Floors & Wings',
    catalogSubheading: 'Large private floors with IT support, parking, and conference rooms.',
    highlights: [
      { title: 'Dedicated IT & VLAN', desc: 'Private network setup and on-site tech support' },
      { title: 'Front Desk & Security', desc: 'Visitor reception and access control included' },
      { title: 'Annual Savings', desc: 'Save up to 15% on 12-month commitments' },
      { title: 'Parking & Townhalls', desc: 'Reserved parking and large training rooms' }
    ],
    smartMatchTitle: 'Compare full floors for bigger teams.',
    smartMatchPitch:
      'Share your seat count (25–120), ideal floor area, IT setup, and ₹ budget to shortlist ready corporate floors.',
    smartMatchDefaults: { orgType: 'enterprise', persons: 50, area: 5500, budget: 480000, workStyle: 'executive' }
  }
};
