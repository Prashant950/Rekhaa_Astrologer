export const HERO = [
  {
    img: '/images/hero-temple.jpg',
    badge: '॥ ॐ श्री गणेशाय नमः ॥',
    t: 'Awaken, Align & Transform with Acharya Rekhaa',
    sub: 'Authentic Vedic Astrology, Vastu Shastra, Palmistry, Numerology, Reiki Healing & Relationship Counseling for complete life harmony.',
  },
  {
    img: '/images/service-kundli.jpg',
    badge: '॥ ज्योतिषं परमं ज्ञानम् ॥',
    t: 'Discover Your Destiny with Vedic Astrology',
    sub: 'Accurate Janam Kundli reading, planetary Dasha insights, and practical Vedic remedies tailored to your unique birth chart.',
  },
  {
    img: '/images/service-vastu.jpg',
    badge: '॥ शुभं भवतु ॥',
    t: 'Harmonize Home, Energy & Relationships',
    sub: 'Non-demolition Vastu balance, Reiki chakra healing, and compassionate relationship guidance rooted in ancient wisdom.',
  },
];

export const ABOUT_IMG = '/images/who-we-are.jpg';

export const NAVAGRAHA = [
  '☉ Surya',
  '☽ Chandra',
  '♂ Mangal',
  '☿ Budh',
  '♃ Guru',
  '♀ Shukra',
  '♄ Shani',
  '☊ Rahu',
  '☋ Ketu',
];

export const ACHARYA_REKHAA = {
  id: 'acharya-rekhaa',
  name: 'Acharya Rekhaa',
  role: 'Founder • Vedic Astrologer, Vastu & Holistic Healer',
  experience: '15+ Years',
  languages: ['Hindi', 'English'],
  specializations: [
    'Vedic Astrologer',
    'Vastu Expert',
    'Palmist',
    'Numerologist',
    'Reiki Healer',
    'Relationship Counselor',
  ],
  rating: '4.9',
  consultations: '8,500+',
  phone: '+91 98765 43210',
  email: 'namaste@acharyarekhaa.in',
  image: '/images/acharya-rekhaa.jpg',
  bio: 'With deep mastery in Parashari Jyotish, Scientific Vastu, Palmistry, Numerology, Reiki Energy Healing, and Relationship Counseling, Acharya Rekhaa empowers individuals and families to awaken clarity, align their destiny, and transform life with peace.',
};

export const DEFAULT_SERVICES = [
  {
    _id: 'svc-vedic-astrologer',
    title: 'Vedic Astrologer',
    category: 'Astrology',
    price: 1100,
    mode: 'In-Person / Video Call',
    popular: true,
    image: '/images/service-kundli.jpg',
    description:
      'In-depth Janam Kundli & planetary Dasha analysis for career, finance, health, marriage, and spiritual growth.',
    fullDetails:
      'Receive an authentic, unhurried Parashari & KP Jyotish reading directly with Acharya Rekhaa. Your Lagna, Navamsa (D-9), Dashamsa (D-10), and Vimshottari Mahadasha cycles are examined carefully to give practical, fear-free clarity and tailored Vedic remedies.',
    benefits: [
      'Complete 12-house birth chart & Nakshatra analysis',
      'Clear career, business, and life-transition roadmap',
      'Manglik, Kaal Sarp, and Sade Sati evaluation',
      'Personalized gemstone, mantra, and charity guidance',
    ],
    included: [
      '1-on-1 Consultation with Acharya Rekhaa',
      'Detailed Kundli & Dasha Overview',
      'Personalized Remedy Plan',
      'Follow-up Guidance',
    ],
  },
  {
    _id: 'svc-vastu-expert',
    title: 'Vastu Expert',
    category: 'Vastu',
    price: 2500,
    mode: 'Site Visit / Floor Plan',
    popular: true,
    image: '/images/service-vastu.jpg',
    description:
      'Scientific Vedic Vastu evaluation for homes, offices, and shops using simple, non-demolition remedies.',
    fullDetails:
      'Harmonize the five elements (Panchatatva) and 16 directional zones of your home or workplace without breaking a single wall. Ideal for new home buyers, renovations, businesses facing stagnation, or families seeking peaceful sleep and prosperity.',
    benefits: [
      '16-zone & entrance energy flow evaluation',
      '100% non-demolition remedies using colors, metals & placement',
      'Boosts household peace, focus, and business abundance',
      'Actionable room-by-room placement blueprint',
    ],
    included: [
      'Directional Floor Plan Grid Audit',
      'Non-Structural Correction Plan',
      'Sacred Yantra & Element Guidance',
      'Post-Implementation Check',
    ],
  },
  {
    _id: 'svc-palmist',
    title: 'Palmist',
    category: 'Palmistry',
    price: 1500,
    mode: 'In-Person / Photo & Video',
    popular: false,
    image: '/images/service-palmist.jpg',
    description:
      'Detailed Hast Rekha (palm line, mount & sign) reading revealing strengths, fortune lines, and life milestones.',
    fullDetails:
      'Your palms carry a living map of your karma, mindset, and evolving destiny. Through traditional Samudrika Shastra and Vedic Hast Rekha analysis, Acharya Rekhaa reads major lines, planetary mounts, and auspicious markings to guide key decisions.',
    benefits: [
      'Life, Heart, Head, Fate & Sun line interpretation',
      'Planetary mount strength & hidden talent discovery',
      'Insights on career shifts, wealth, and partnership compatibility',
      'Practical remedies when accurate birth time is unavailable',
    ],
    included: [
      'Left & Right Palm Comparative Study',
      'Planetary Mount Assessment',
      'Auspicious Sign Identification',
      'Personalized Action Takeaways',
    ],
  },
  {
    _id: 'svc-numerologist',
    title: 'Numerologist',
    category: 'Numerology',
    price: 1500,
    mode: 'In-Person / Video Call',
    popular: false,
    image: '/images/service-numerologist.jpg',
    description:
      'Ank Jyotish & Lo Shu grid analysis for lucky name spelling, mobile/business numbers, and life-path alignment.',
    fullDetails:
      'Numbers carry distinct cosmic vibrations tied to the nine planets. Acharya Rekhaa evaluates your Psychic (Moolank), Destiny (Bhagyank), and Lo Shu grid to align your name spelling, baby name, brand name, or vehicle/mobile numbers with success.',
    benefits: [
      'Moolank, Bhagyank & Lo Shu Grid missing-number analysis',
      'Name correction & lucky business/brand naming',
      'Compatible mobile, house & vehicle number selection',
      'Personal year forecast for upcoming opportunities',
    ],
    included: [
      'Complete Numerology & Lo Shu Chart',
      'Name Vibration Assessment',
      'Lucky Colors, Dates & Crystal Tips',
      'Annual Personal Year Guidance',
    ],
  },
  {
    _id: 'svc-reiki-healer',
    title: 'Reiki Healer',
    category: 'Healing',
    price: 1800,
    mode: 'In-Person / Distance Healing',
    popular: true,
    image: '/images/service-reiki.jpg',
    description:
      'Restorative Reiki energy healing & 7-chakra balancing to release emotional blocks, anxiety, and aura fatigue.',
    fullDetails:
      'Experience gentle, deeply restorative universal life-force (Prana) healing. Whether in person or via distance Reiki, Acharya Rekhaa clears stagnant aura blocks, calms overthinking, and rebalances all seven chakras for inner peace and vitality.',
    benefits: [
      'Deep stress relief, emotional release, and restful sleep',
      'Balances all 7 chakras from Root to Crown',
      'Removes aura heaviness and restores mental clarity',
      'Includes personalized crystal & affirmation practices',
    ],
    included: [
      '7-Chakra Aura Scan & Cleansing',
      'Guided Energy Healing Session',
      'Crystal & Breathwork Recommendations',
      'Self-Healing Affirmation Sheet',
    ],
  },
  {
    _id: 'svc-relationship-counselor',
    title: 'Relationship Counselor',
    category: 'Counseling',
    price: 2000,
    mode: 'In-Person / Private Video Call',
    popular: false,
    image: '/images/service-relationship.jpg',
    description:
      'Compassionate Vedic compatibility & heart-centered counseling for couples, marriage harmony, and family peace.',
    fullDetails:
      'Combining emotional intelligence with Vedic synastry (Kundli & Numerology compatibility), Acharya Rekhaa helps individuals and couples heal misunderstandings, rebuild trust, evaluate marriage prospects, and foster lasting harmony at home.',
    benefits: [
      'Safe, confidential space for couples & individuals',
      'Ashtakoot & Venus/Moon emotional compatibility insights',
      'Practical communication & conflict-resolution guidance',
      'Gentle spiritual remedies to restore warmth and trust',
    ],
    included: [
      'Private 1-on-1 or Couple Session',
      'Compatibility & Emotional Insight Review',
      'Harmony & Communication Roadmap',
      'Heart-Chakra Healing Tips',
    ],
  },
];

const LEGACY_TITLES = new Set([
  'kundli reading',
  'kundli reading & birth chart',
  'griha pravesh pooja',
  'satyanarayan katha',
  'satyanarayan katha & havan',
  'rudrabhishek',
  'rudrabhishek pooja',
  'vivah muhurat',
  'vivah muhurat & kundli milan',
  'navgraha shanti',
  'navgraha shanti havan',
  'vastu shastra consultation',
  'palmistry & numerology',
  'maha mrityunjaya jaap',
]);

export function enhanceService(svc) {
  const titleLower = (svc.title || '').trim().toLowerCase();
  if (LEGACY_TITLES.has(titleLower)) return null;

  const matched =
    DEFAULT_SERVICES.find((d) => d._id === svc._id) ||
    DEFAULT_SERVICES.find((d) => d.title.toLowerCase() === titleLower);

  return {
    _id: svc._id || matched?._id || titleLower,
    title: svc.title || matched?.title || 'Vedic Consultation',
    category: svc.category || matched?.category || 'Astrology',
    mode: svc.mode || matched?.mode || 'In-Person / Video Call',
    popular: typeof svc.popular === 'boolean' ? svc.popular : matched?.popular || false,
    image: svc.image || matched?.image || '/images/service-kundli.jpg',
    description: svc.description || matched?.description || '',
    fullDetails: svc.fullDetails || svc.description || matched?.fullDetails || '',
    benefits: Array.isArray(svc.benefits) && svc.benefits.length > 0 ? svc.benefits : matched?.benefits || [],
    included: Array.isArray(svc.included) && svc.included.length > 0 ? svc.included : matched?.included || [],
  };
}

export const ASTROLOGERS = [
  ACHARYA_REKHAA,
  {
    id: 'pt-rajesh-shastri',
    name: 'Pt. Rajesh Shastri',
    role: 'Senior Vedic Jyotish & Karmakand Acharya',
    experience: '25+ Years',
    languages: ['Hindi', 'English', 'Sanskrit'],
    specializations: ['Vedic Astrologer', 'Kundli Milan', 'Vedic Rituals'],
    rating: '4.9',
    consultations: '6,500+',
    phone: '+91 98765 43211',
    email: 'rajesh.shastri@acharyarekhaa.in',
    image: '/images/astro-1.jpg',
    bio: 'Kashi Vidyapith alumnus specializing in Parashari Jyotish, Dasha forecasting, and authentic Vedic ceremonies for families worldwide.',
  },
  {
    id: 'pt-anil-mishra',
    name: 'Pt. Anil Mishra',
    role: 'Vastu Expert & Numerologist',
    experience: '20+ Years',
    languages: ['Hindi', 'English', 'Awadhi'],
    specializations: ['Vastu Expert', 'Numerologist', 'Commercial Vastu'],
    rating: '4.8',
    consultations: '5,100+',
    phone: '+91 98765 43213',
    email: 'anil.mishra@acharyarekhaa.in',
    image: '/images/astro-3.jpg',
    bio: 'Helps homeowners and businesses unlock peaceful prosperity through non-demolition Vastu corrections and Ank Jyotish.',
  },
  {
    id: 'guru-ravi-sharma',
    name: 'Guru Ravi Sharma',
    role: 'Reiki Healer & Spiritual Counselor',
    experience: '12+ Years',
    languages: ['Hindi', 'English', 'Sanskrit'],
    specializations: ['Reiki Healer', 'Chakra Balancing', 'Relationship Counselor'],
    rating: '4.9',
    consultations: '3,400+',
    phone: '+91 98765 43214',
    email: 'ravi.sharma@acharyarekhaa.in',
    image: '/images/astro-4.jpg',
    bio: 'Dedicated to Reiki energy healing, mantra meditation, and holistic counseling for inner calm, clarity, and relationship peace.',
  },
];

export const CLIENTS = [
  {
    name: 'Amit Verma',
    city: 'Lucknow',
    service: 'Vedic Astrologer',
    rating: 5,
    quote:
      'Acharya Rekhaa read my birth chart with remarkable precision. Her career advice and simple remedies helped me navigate a major job transition smoothly.',
  },
  {
    name: 'Sunita Singh',
    city: 'Kanpur',
    service: 'Reiki Healer',
    rating: 5,
    quote:
      'The Reiki healing sessions brought such deep calm and better sleep. I felt lighter and much more focused within just a few days.',
  },
  {
    name: 'Rohit Gupta',
    city: 'New Delhi',
    service: 'Vastu Expert',
    rating: 5,
    quote:
      'No unnecessary demolitions or fear! The directional Vastu adjustments suggested for our office brought immediate clarity and calm.',
  },
  {
    name: 'Priya & Kunal Joshi',
    city: 'Pune',
    service: 'Relationship Counselor',
    rating: 5,
    quote:
      'Acharya Rekhaa listened with such warmth and combined relationship counseling with astrology insights. Truly transformative for our marriage.',
  },
  {
    name: 'Dr. Vivek Tiwari',
    city: 'Varanasi',
    service: 'Palmist',
    rating: 5,
    quote:
      'Without an exact birth time, the Palmistry reading gave me accurate insights into my career path and strengths.',
  },
  {
    name: 'Neha Agarwal',
    city: 'Bengaluru',
    service: 'Numerologist',
    rating: 5,
    quote:
      'My brand name numerology consultation was spot-on. Everything was explained logically and practically.',
  },
];

export const VIDEOS = [
  {
    id: '_QbfwS43Tmg',
    title: 'Shubh Griha Pravesh Havan & Vedic Pooja',
    pandit: 'Pandit Ji • Guru Mantra',
    category: 'Vedic Rituals',
    description: 'Watch authentic Vedic Havan, Kalash Sthapana, and housewarming rituals performed step-by-step.',
  },
  {
    id: 'HCi2jO4uwA8',
    title: 'Shri Satyanarayan Shodashopachar Pujan Vidhi',
    pandit: 'Acharya Karmakand',
    category: 'Sacred Pooja',
    description: 'Traditional Satyanarayan worship with complete Sanskrit mantras and sacred offerings.',
  },
  {
    id: 'wTmQzYeC35I',
    title: 'Complete Kashi Vedic Rudrabhishek Pooja',
    pandit: 'Varanasi Vedic Pujaries',
    category: 'Rudrabhishek',
    description: 'Soulful Rudri chanting and sacred Shivling Abhishek performed in traditional Kashi style.',
  },
];

export const CONTACT = {
  phone: '+91 98765 43210',
  whatsapp: '919876543210',
  email: 'namaste@acharyarekhaa.in',
  address: '24, Shastri Marg, Near Hanuman Mandir, Hazratganj, Lucknow, Uttar Pradesh 226001',
};
