import ServiceGrid from '../components/ServiceGrid';

export default function Services() {
  return (
    <div className="pt-[76px] sm:pt-[82px] min-h-screen bg-stone-50">
      <section className="bg-gradient-to-r from-maroon via-[#6d0a15] to-maroon text-white py-12 sm:py-16 border-b-4 border-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-gold">
            ✦ Vedic Astrology &amp; Holistic Guidance ✦
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold mt-2">Our Sacred Services</h1>
          <p className="text-amber-100/85 max-w-2xl mx-auto mt-3 text-sm sm:text-base">
            Filter by specialty or search for Vedic Astrologer, Vastu Expert, Palmist, Numerologist, Reiki Healer, and Relationship Counselor. Click <b>View Details</b> to inspect benefits and book your consultation.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <ServiceGrid filter />
      </section>
    </div>
  );
}
