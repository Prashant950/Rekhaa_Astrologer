import { Link } from 'react-router-dom';
import { ASTROLOGERS } from '../data';
import { MailIcon, PhoneIcon, StarIcon } from '../components/Icons';

export default function Astrologer() {
  return (
    <div className="pt-[76px] sm:pt-[82px] min-h-screen bg-stone-50">
      <section className="bg-gradient-to-r from-maroon via-[#6d0a15] to-maroon text-white py-12 sm:py-16 border-b-4 border-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-gold">
            ✦ Learned Acharyas &amp; Holistic Healers ✦
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold mt-2">Our Vedic Astrologers</h1>
          <p className="text-amber-100/85 max-w-2xl mx-auto mt-3 text-sm sm:text-base">
            Connect directly with Acharya Rekhaa and our verified Jyotish experts, Vastu consultants, Palmists, Numerologists, and Reiki healers.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid md:grid-cols-2 gap-8">
          {ASTROLOGERS.map((a) => (
            <article
              key={a.id}
              className="card overflow-hidden flex flex-col sm:flex-row hover:shadow-xl transition-shadow"
            >
              <div className="sm:w-52 md:w-56 shrink-0 relative bg-[#320207]">
                <img
                  src={a.image}
                  alt={a.name}
                  className="w-full h-72 sm:h-full object-cover object-top"
                />
                <span className="absolute top-3 left-3 bg-maroon/90 text-gold border border-gold/60 text-xs font-bold px-2.5 py-1 rounded-full">
                  {a.experience}
                </span>
              </div>

              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                      ● Verified Acharya
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-maroon bg-amber-100 px-2.5 py-0.5 rounded-full">
                      <StarIcon className="w-3.5 h-3.5 text-[#B4690E]" /> {a.rating} ({a.consultations})
                    </span>
                  </div>

                  <h2 className="font-display font-bold text-2xl text-maroon mt-2">
                    {a.name}
                  </h2>
                  <p className="text-sm font-semibold text-[#B4690E]">{a.role}</p>

                  <p className="text-sm text-stone-600 mt-2.5 leading-relaxed">{a.bio}</p>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {a.specializations.map((sp) => (
                      <span
                        key={sp}
                        className="text-xs bg-orange-50 text-maroon border border-amber-200 px-2.5 py-0.5 rounded-full font-medium"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>

                  <p className="text-xs text-stone-500 mt-2.5">
                    <b>Languages:</b> {a.languages.join(', ')}
                  </p>
                </div>

                <div className="pt-3 border-t border-amber-100 space-y-2.5">
                  <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 space-y-1.5 text-xs sm:text-sm">
                    <a
                      href={`tel:${a.phone.replace(/\s+/g, '')}`}
                      className="flex items-center gap-2 text-maroon font-semibold hover:text-[#B4690E] transition"
                    >
                      <PhoneIcon className="w-4 h-4 text-[#B4690E] shrink-0" />
                      <span>{a.phone}</span>
                    </a>
                    <a
                      href={`mailto:${a.email}`}
                      className="flex items-center gap-2 text-stone-700 hover:text-maroon transition break-all"
                    >
                      <MailIcon className="w-4 h-4 text-[#B4690E] shrink-0" />
                      <span>{a.email}</span>
                    </a>
                  </div>

                  <Link
                    to="/appointment"
                    className="btn w-full text-sm !py-2"
                  >
                    Book Consultation
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
