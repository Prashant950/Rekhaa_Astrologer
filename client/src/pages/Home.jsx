import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HERO, NAVAGRAHA, CLIENTS, VIDEOS, ABOUT_IMG } from '../data';
import ServiceGrid from '../components/ServiceGrid';
import { useAuth } from '../context/AuthContext';
import { CheckCircleIcon, StarIcon } from '../components/Icons';

function ClientCarousel() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [perView, setPerView] = useState(3);

  useEffect(() => {
    const update = () => {
      if (window.innerWidth < 640) setPerView(1);
      else if (window.innerWidth < 1024) setPerView(2);
      else setPerView(3);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const maxIdx = Math.max(0, CLIENTS.length - perView);

  useEffect(() => {
    if (idx > maxIdx) setIdx(0);
  }, [maxIdx, idx]);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => {
      setIdx((prev) => (prev >= maxIdx ? 0 : prev + 1));
    }, 3600);
    return () => clearInterval(timer);
  }, [paused, maxIdx]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${(idx * 100) / perView}%)` }}
        >
          {CLIENTS.map((c) => (
            <div
              key={c.name}
              style={{ width: `${100 / perView}%` }}
              className="shrink-0 px-3 py-2"
            >
              <article className="card h-full p-6 flex flex-col justify-between bg-gradient-to-b from-white to-amber-50/40 hover:shadow-xl transition-shadow">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-0.5 text-gold">
                      {Array.from({ length: c.rating }).map((_, k) => (
                        <StarIcon key={k} className="w-4 h-4" />
                      ))}
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider bg-amber-100 text-maroon px-2.5 py-0.5 rounded-full">
                      {c.service}
                    </span>
                  </div>
                  <p className="text-stone-700 text-sm sm:text-base leading-relaxed italic">
                    “{c.quote}”
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-amber-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-maroon text-gold font-bold flex items-center justify-center shrink-0 border border-gold">
                    {c.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-maroon text-sm truncate">{c.name}</p>
                    <p className="text-xs text-stone-500">{c.city} • Verified Devotee</p>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>

      {/* Carousel Controls */}
      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          type="button"
          aria-label="Previous testimonial"
          onClick={() => setIdx((p) => (p <= 0 ? maxIdx : p - 1))}
          className="w-9 h-9 rounded-full border-2 border-gold text-maroon hover:bg-gold transition flex items-center justify-center font-bold"
        >
          ←
        </button>
        <div className="flex items-center gap-2">
          {Array.from({ length: maxIdx + 1 }).map((_, k) => (
            <button
              key={k}
              type="button"
              aria-label={`Slide ${k + 1}`}
              onClick={() => setIdx(k)}
              className={`h-2.5 rounded-full transition-all ${
                idx === k ? 'w-7 bg-maroon' : 'w-2.5 bg-amber-300 hover:bg-gold'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label="Next testimonial"
          onClick={() => setIdx((p) => (p >= maxIdx ? 0 : p + 1))}
          className="w-9 h-9 rounded-full border-2 border-gold text-maroon hover:bg-gold transition flex items-center justify-center font-bold"
        >
          →
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const [i, setI] = useState(0);
  const { user, setModal } = useAuth();

  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % HERO.length), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="relative min-h-[640px] h-screen overflow-hidden">
        {HERO.map((h, k) => (
          <div
            key={k}
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
              k === i ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
            }`}
            style={{
              backgroundImage: `url(${h.img})`,
              transitionProperty: 'opacity, transform',
              transitionDuration: '1200ms, 6000ms',
            }}
          />
        ))}
        {/* Subtle neutral readability vignette so HD image stays crisp & natural without red tint */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />

        <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 pt-16 grid lg:grid-cols-2 items-center gap-10">
          <div className="text-white max-w-2xl">
            <span className="inline-block text-xs sm:text-sm font-semibold tracking-widest text-gold bg-black/45 backdrop-blur-xs border border-gold/60 px-3.5 py-1 rounded-full mb-4 shadow">
              {HERO[i].badge}
            </span>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight drop-shadow-[0_3px_12px_rgba(0,0,0,0.8)]">
              {HERO[i].t}
            </h1>
            <p className="my-5 text-sm sm:text-lg text-amber-50/95 leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              {HERO[i].sub}
            </p>
            <div className="flex flex-wrap gap-3.5">
              {user ? (
                <Link to="/appointment" className="btn text-sm sm:text-base shadow-lg">
                  Book Appointment
                </Link>
              ) : (
                <button className="btn text-sm sm:text-base shadow-lg" onClick={() => setModal(true)}>
                  Consult Now
                </button>
              )}
              <Link
                to="/services"
                className="btn-outline !bg-black/40 !text-gold !border-gold hover:!bg-gold hover:!text-maroon text-sm sm:text-base backdrop-blur-xs shadow-lg"
              >
                Explore Services
              </Link>
            </div>
          </div>

          {/* Authentic Vedic Sacred Mandala & Navagraha Chakra */}
          <div className="hidden lg:flex justify-center">
            <div className="relative w-96 h-96 flex items-center justify-center">
              {/* Outer Radiant Glow */}
              <div className="absolute inset-4 rounded-full bg-amber-500/15 blur-2xl pointer-events-none" />

              {/* Rotating Sacred Lotus & Yantra SVG */}
              <svg
                viewBox="0 0 360 360"
                className="absolute inset-0 w-full h-full drop-shadow-[0_0_24px_rgba(246,171,35,0.4)]"
                style={{ animation: 'spin360 70s linear infinite' }}
                aria-hidden="true"
              >
                <circle cx="180" cy="180" r="168" fill="none" stroke="#F6AB23" strokeWidth="1.5" strokeOpacity="0.55" strokeDasharray="6 6" />
                <circle cx="180" cy="180" r="144" fill="none" stroke="#FFD166" strokeWidth="1.5" strokeOpacity="0.65" />
                <circle cx="180" cy="180" r="102" fill="none" stroke="#F6AB23" strokeWidth="1.5" strokeOpacity="0.7" />
                {Array.from({ length: 12 }).map((_, k) => (
                  <g key={k} transform={`rotate(${k * 30} 180 180)`}>
                    <path
                      d="M180 38 C192 62, 194 82, 180 96 C166 82, 168 62, 180 38 Z"
                      fill="rgba(246,171,35,0.16)"
                      stroke="#F6AB23"
                      strokeWidth="1.2"
                      strokeOpacity="0.7"
                    />
                    <circle cx="180" cy="12" r="2.5" fill="#FFD166" />
                  </g>
                ))}
                {/* Sacred Sri Yantra Star Triangles */}
                <polygon points="180,82 265,228 95,228" fill="none" stroke="#FFD166" strokeWidth="1.4" strokeOpacity="0.75" />
                <polygon points="180,278 265,132 95,132" fill="none" stroke="#F6AB23" strokeWidth="1.4" strokeOpacity="0.75" />
              </svg>

              {/* Rotating Navagraha Orbit with Upright Badges */}
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{ animation: 'spin360 48s linear infinite' }}
              >
                {NAVAGRAHA.map((n, k) => (
                  <div
                    key={n}
                    className="absolute"
                    style={{
                      transform: `rotate(${k * 40}deg) translateY(-168px) rotate(-${k * 40}deg)`,
                    }}
                  >
                    <span
                      className="inline-block bg-maroon/95 border border-gold text-gold text-xs font-bold px-3 py-1 rounded-full shadow-[0_0_14px_rgba(0,0,0,0.65)] whitespace-nowrap"
                      style={{ animation: 'spinReverse360 48s linear infinite' }}
                    >
                      {n}
                    </span>
                  </div>
                ))}
              </div>

              {/* Stationary Upright Sacred Om Center Seal */}
              <div className="relative z-10 w-36 h-36 rounded-full bg-gradient-to-b from-maroon via-[#320207] to-black border-2 border-gold shadow-[0_0_35px_rgba(246,171,35,0.55)] flex flex-col items-center justify-center text-center">
                <div className="absolute inset-1.5 rounded-full border border-gold/40 pointer-events-none" />
                <span className="text-gold text-6xl font-serif leading-none drop-shadow-[0_2px_10px_rgba(246,171,35,0.6)] select-none">
                  ॐ
                </span>
                <span className="text-[10px] tracking-[0.2em] uppercase text-amber-200 font-semibold mt-1">
                  Vedic Jyotish
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-6 inset-x-0 flex justify-center gap-2.5">
          {HERO.map((_, k) => (
            <button
              key={k}
              aria-label={`Hero slide ${k + 1}`}
              onClick={() => setI(k)}
              className={`h-2.5 rounded-full border border-gold transition-all ${
                k === i ? 'w-8 bg-gold' : 'w-2.5 bg-transparent hover:bg-gold/50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Who We Are Section — Compact Framed Left Image + Rich Right Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="grid md:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="md:col-span-5 flex justify-center">
            <div className="relative max-w-xs sm:max-w-sm w-full">
              <div className="absolute -inset-3 rounded-2xl border-2 border-gold/40 translate-x-2 translate-y-2 pointer-events-none" />
              <div className="relative overflow-hidden rounded-2xl border-4 border-gold shadow-xl bg-maroon">
                <img
                  src={ABOUT_IMG}
                  alt="Senior Vedic Pandit & Acharya"
                  className="w-full h-72 sm:h-80 object-cover object-top"
                />
                <div className="bg-maroon/95 text-white px-4 py-2.5 flex items-center justify-between border-t border-gold/40">
                  <div>
                    <p className="text-gold font-display font-bold text-sm">Kashi &amp; Lucknow Lineage</p>
                    <p className="text-[11px] text-amber-100/80">Shastra-Certified Acharyas</p>
                  </div>
                  <span className="bg-gold text-maroon text-xs font-extrabold px-2.5 py-1 rounded-lg">
                    25+ Yrs
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#B4690E]">
                ✦ Who We Are ✦
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-maroon mt-1.5 leading-snug">
                Authentic Vedic Wisdom &amp; Sacred Rituals for Modern Life
              </h2>
            </div>

            <p className="text-stone-700 leading-relaxed text-sm sm:text-base">
              Rooted in generations of Kashi and Awadh Vedic scholarship, we bridge timeless Jyotish Shastra and Karmakand traditions with practical clarity. Whether you seek deep Janam Kundli insight, non-demolition Vastu balance, or an auspicious home Pooja, our senior Acharyas guide every step with sincerity and precision.
            </p>

            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              {[
                'Verified Kashi & Sanskrit Vidyapith Pandits',
                '100% Authentic Mantra Vidhi & Samagri',
                'Transparent, Fear-Free Astrological Remedies',
                '15,000+ Consultations & Poojas Completed',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2.5 bg-orange-50/70 border border-amber-200/80 rounded-xl p-3 text-sm text-stone-800 font-medium"
                >
                  <CheckCircleIcon className="w-4 h-4 text-[#B4690E] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/about" className="btn text-sm sm:text-base">
                Know More About Us
              </Link>
              <Link to="/astrologer" className="btn-outline text-sm sm:text-base">
                Meet Our Astrologers
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Our Services Section — HD Images, No Rate, View Details Modal */}
      <section className="bg-gradient-to-b from-orange-50 to-amber-50/50 py-16 sm:py-20 border-y border-amber-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#B4690E]">
              ✦ Sacred Offerings ✦
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-maroon mt-1.5">
              Our Vedic Services &amp; Poojas
            </h2>
            <p className="text-stone-600 text-sm sm:text-base mt-2.5">
              Explore our authentic consultations and Vedic rituals. Click <b>View Details</b> on any service to read the complete vidhi, benefits, and book your slot.
            </p>
          </div>

          <ServiceGrid limit={6} />

          <div className="text-center mt-10">
            <Link to="/services" className="btn text-sm sm:text-base">
              View All Services
            </Link>
          </div>
        </div>
      </section>

      {/* Our Clients Say — Auto-Playing Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#B4690E]">
            ✦ Devotee Experiences ✦
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-maroon mt-1.5">
            Our Clients Say
          </h2>
          <p className="text-stone-600 text-sm sm:text-base mt-2">
            Trusted by thousands of families across India and worldwide for accurate guidance and peaceful rituals.
          </p>
        </div>

        <ClientCarousel />
      </section>

      {/* Real Pooja Videos Section */}
      <section className="bg-gradient-to-b from-maroon to-maroon-dark py-16 sm:py-20 border-t-4 border-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-gold">
              ✦ Live Ritual Glimpses ✦
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1.5">
              Authentic Pooja &amp; Havan Videos
            </h2>
            <p className="text-amber-100/80 text-sm sm:text-base mt-2">
              Watch traditional Vedic Pooja, Havan, and Rudrabhishek rituals performed by experienced Pandits with sacred mantras.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-7">
            {VIDEOS.map((v) => (
              <div
                key={v.id}
                className="bg-white/5 border border-gold/40 rounded-2xl overflow-hidden shadow-xl hover:border-gold transition flex flex-col"
              >
                <div className="aspect-video w-full bg-black">
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${v.id}`}
                    title={v.title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <div className="p-4 sm:p-5 text-white flex-1 flex flex-col justify-between">
                  <div>
                    <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-gold text-maroon px-2.5 py-0.5 rounded-full mb-2">
                      {v.category}
                    </span>
                    <h3 className="font-display font-bold text-base sm:text-lg text-gold leading-snug">
                      {v.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-amber-100/80 mt-1.5 leading-relaxed">
                      {v.description}
                    </p>
                  </div>
                  <p className="text-xs text-gold/80 mt-3 pt-2.5 border-t border-gold/20">
                    Performed by: {v.pandit}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
