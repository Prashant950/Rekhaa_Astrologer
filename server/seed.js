require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Service = require('./models/Service');

const SEED_SERVICES = [
  {
    title: 'Vedic Astrologer',
    category: 'Astrology',
    mode: 'In-Person / Video Call',
    popular: true,
    price: 0,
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
    title: 'Vastu Expert',
    category: 'Vastu',
    mode: 'Site Visit / Floor Plan',
    popular: true,
    price: 0,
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
    title: 'Palmist',
    category: 'Palmistry',
    mode: 'In-Person / Photo & Video',
    popular: false,
    price: 0,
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
    title: 'Numerologist',
    category: 'Numerology',
    mode: 'In-Person / Video Call',
    popular: false,
    price: 0,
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
    title: 'Reiki Healer',
    category: 'Healing',
    mode: 'In-Person / Distance Healing',
    popular: true,
    price: 0,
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
    title: 'Relationship Counselor',
    category: 'Counseling',
    mode: 'In-Person / Private Video Call',
    popular: false,
    price: 0,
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

(async () => {
  await connectDB();
  if (!(await User.findOne({ role: 'admin' }))) {
    await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL,
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
      role: 'admin',
    });
  }
  await Service.deleteMany({});
  await Service.insertMany(SEED_SERVICES);
  console.log('Seeded 6 Acharya Rekhaa services. Admin:', process.env.ADMIN_EMAIL);
  process.exit();
})();
