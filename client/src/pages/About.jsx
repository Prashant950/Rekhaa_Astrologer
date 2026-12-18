import { Link } from 'react-router-dom';
import { ABOUT_IMG } from '../data';
import { CheckCircleIcon, StarIcon } from '../components/Icons';

const STATS = [
  ['25+', 'Years of Vedic Heritage'],
  ['15,000+', 'Janam Kundlis Analyzed'],
  ['8,500+', 'Sacred Poojas Conducted'],
  ['4.9 ★', 'Verified Devotee Rating'],
];

const DISCIPLINES = [
  {
    title: 'Parashari & KP Jyotish',
    desc: 'Deep birth chart calculations, Vimshottari Dasha analysis, transit forecasting, and accurate Muhurat selection.',
    tag: 'Astrology',
  },
  {
    title: 'Vedic Karmakand & Havan',
    desc: 'Griha Pravesh, Satyanarayan Katha, Rudrabhishek, Navgraha Shanti, and Vivah rituals strictly per Shastra vidhi.',
    tag: 'Pooja Vidhi',
  },
  {
    title: 'Scientific Vastu Shastra',
    desc: '16-zone residential and commercial energy alignment using practical, non-demolition remedies.',
    tag: 'Vastu',
  },
  {
    title: 'Numerology & Gemology',
    desc: 'Lucky name vibration, business number harmony, and lab-certified Ratna recommendations.',
    tag: 'Guidance',
  },
];

const PILLARS = [
  {
    title: 'Kashi & Vidyapith Lineage',
    text: 'Every Acharya in our Kendra is formally trained in Sanskrit, Jyotish Shastra, and traditional Vedic Karmakand.',
  },
  {
    title: 'Pure Samagri & Vidhi',
    text: 'We never rush rituals. Every mantra, sankalp, and havan ahuti is performed with pure cow ghee, herbs, and devotion.',
  },
  {
    title: 'Fear-Free Ethical Guidance',
    text: 'We believe astrology empowers you with clarity—never fear or superstition. Remedies are practical and transparent.',
  },
  {
    title: 'Online & Home Visit Flexibility',
    text: 'Book Pandits for home/temple poojas or connect via high-definition video consultation from anywhere in the world.',
  },
  {
    title: 'Transparent Dakshina',
    text: 'Clear upfront pricing with detailed inclusions so your family experiences complete peace of mind.',
  },
  {
    title: '100% Privacy & Care',
    text: 'Your birth details, family questions, and personal horoscopes remain strictly confidential with your consulting Acharya.',
  },
];

export default function About() {
  return (
    <div className="pt-[76px] sm:pt-[82px] min-h-screen bg-stone-50">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-maroon via-[#6d0a15] to-maroon text-white py-14 sm:py-18 border-b-4 border-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-gold">
            ॥ ज्ञानं परमं ध्येयम् ॥
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold mt-2">About Our Vedic Kendra</h1>
          <p className="text-amber-100/85 max-w-2xl mx-auto mt-3 text-sm sm:text-base leading-relaxed">
            Three generations of dedicated Vedic scholars preserving authentic Jyotish Shastra, Vastu wisdom, and sacred Hindu rituals with warmth and clarity.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid md:grid-cols-12 gap-10 items-center">
        <div className="md:col-span-5 flex justify-center">
          <div className="relative max-w-sm w-full">
            <div className="absolute -inset-3 rounded-2xl border-2 border-gold/40 translate-x-2 translate-y-2 pointer-events-none" />
            <img
              src={ABOUT_IMG}
              alt="Our Senior Vedic Acharya"
              className="relative rounded-2xl border-4 border-gold shadow-xl w-full h-80 object-cover object-top"
            />
          </div>
        </div>

        <div className="md:col-span-7 space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-[#B4690E]">
            ✦ Our Sacred Legacy ✦
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-maroon leading-snug">
            Serving Families with Truth, Devotion &amp; Shastra Precision
          </h2>
          <p className="text-stone-700 leading-relaxed text-sm sm:text-base">
            Founded in Lucknow with roots in the ancient Vedic traditions of Varanasi (Kashi), Astrologer Vedic Kendra was established to bring genuine, unhurried spiritual guidance to modern households. Over the last 25+ years, our family of Acharyas and Pandits has guided thousands of devotees through life’s defining milestones—from naming newborns and matching horoscopes to consecrating new homes and performing sacred Havans.
          </p>
          <p className="text-stone-700 leading-relaxed text-sm sm:text-base">
            Unlike automated horoscope apps, every chart we examine is manually studied alongside your life context, Nakshatras, and Dasha periods. We explain the reasoning behind every planetary insight in clear language so you feel confident and peaceful.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/appointment" className="btn text-sm sm:text-base">
              Book a Consultation
            </Link>
           
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="bg-maroon text-white py-12 border-y-4 border-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {STATS.map(([num, label]) => (
            <div key={label} className="p-4 rounded-2xl bg-white/5 border border-gold/30">
              <p className="text-3xl sm:text-4xl font-display font-bold text-gold">{num}</p>
              <p className="text-xs sm:text-sm text-amber-100/90 mt-1.5 font-medium">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Disciplines */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#B4690E]">
            ✦ Areas of Mastery ✦
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-maroon mt-1.5">
            Our Four Vedic Pillars
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DISCIPLINES.map((d) => (
            <div key={d.title} className="card p-6 hover:-translate-y-1 transition-transform">
              <span className="inline-block text-xs font-bold uppercase tracking-wider bg-amber-100 text-maroon px-3 py-1 rounded-full mb-3">
                {d.tag}
              </span>
              <h3 className="font-display font-bold text-lg text-maroon mb-2">{d.title}</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{d.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-orange-50/70 py-14 sm:py-20 border-t border-amber-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#B4690E]">
              ✦ Why Devotees Trust Us ✦
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-maroon mt-1.5">
              Our Promise of Purity &amp; Authenticity
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PILLARS.map((p) => (
              <div key={p.title} className="bg-white rounded-2xl p-6 shadow-sm border border-amber-200 flex gap-3.5">
                <CheckCircleIcon className="w-6 h-6 text-[#B4690E] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display font-bold text-maroon text-base mb-1.5">{p.title}</h3>
                  <p className="text-sm text-stone-600 leading-relaxed">{p.text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 bg-maroon rounded-2xl p-6 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 border-2 border-gold shadow-xl">
            <div className="space-y-1.5 text-center md:text-left">
              <div className="inline-flex items-center gap-1 text-gold text-xs font-bold uppercase tracking-wider">
                <StarIcon className="w-4 h-4" /> Personalized Spiritual Guidance
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold">
                Ready for Your Kundli or Home Pooja?
              </h3>
              <p className="text-sm text-amber-100/85">
                Schedule an auspicious consultation slot with our senior Acharyas today.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/appointment" className="btn">
                Book Appointment
              </Link>
              <Link to="/contact" className="btn-outline !text-gold !border-gold hover:!bg-gold hover:!text-maroon">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
