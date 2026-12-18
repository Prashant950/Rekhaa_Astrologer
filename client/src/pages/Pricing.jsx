import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api';
import { DEFAULT_SERVICES, enhanceService } from '../data';
import { useAuth } from '../context/AuthContext';
import BookModal from '../components/BookModal';
import ServiceDetailsModal from '../components/ServiceDetailsModal';
import { CheckCircleIcon } from '../components/Icons';

export default function Pricing() {
  const [list, setList] = useState(DEFAULT_SERVICES);
  const [cat, setCat] = useState('All');
  const [bookSvc, setBookSvc] = useState(null);
  const [detailSvc, setDetailSvc] = useState(null);
  const { user, setModal } = useAuth();

  useEffect(() => {
    api
      .get('/user/services')
      .then((r) => {
        if (!Array.isArray(r.data) || r.data.length === 0) return;
        const mapped = r.data.map(enhanceService).filter(Boolean);
        if (mapped.length > 0) {
          const merged = DEFAULT_SERVICES.map((def) => {
            const found = mapped.find((m) => m.title.toLowerCase() === def.title.toLowerCase());
            return found ? { ...def, _id: found._id } : def;
          });
          setList(merged);
        }
      })
      .catch(() => {});
  }, []);

  const cats = ['All', ...new Set(list.map((s) => s.category))];
  const shown = list.filter((s) => cat === 'All' || s.category === cat);

  const handleBook = (service) => {
    setDetailSvc(null);
    if (!user) {
      toast('Please sign in or register to book your appointment', { icon: '🙏' });
      setModal(true);
      return;
    }
    setBookSvc(service);
  };

  return (
    <div className="pt-[76px] sm:pt-[82px] min-h-screen bg-stone-50">
      <section className="bg-gradient-to-r from-maroon via-[#6d0a15] to-maroon text-white py-12 sm:py-16 border-b-4 border-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-gold">
            ✦ Personalized Consultations ✦
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold mt-2">Consultation Services</h1>
          <p className="text-amber-100/85 max-w-2xl mx-auto mt-3 text-sm sm:text-base">
            Explore Acharya Rekhaa’s holistic consultation offerings and reserve your personal session directly.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
        <div className="flex flex-wrap justify-center gap-2">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border-2 transition ${
                cat === c
                  ? 'bg-maroon text-gold border-maroon shadow'
                  : 'bg-white text-maroon border-gold/60 hover:border-gold'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {shown.map((s) => (
            <article
              key={s._id}
              className={`card overflow-hidden flex flex-col justify-between transition hover:shadow-xl ${
                s.popular ? 'ring-2 ring-gold' : ''
              }`}
            >
              <div>
                <div className="relative h-48 w-full overflow-hidden bg-[#320207]">
                  <img src={s.image} alt={s.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-maroon/90 via-maroon/25 to-transparent" />
                  <span className="absolute top-3 left-3 bg-maroon/90 text-gold border border-gold/50 text-xs font-bold px-2.5 py-0.5 rounded-full">
                    {s.category}
                  </span>
                  {s.popular && (
                    <span className="absolute top-3 right-3 bg-gold text-maroon text-xs font-extrabold px-2.5 py-0.5 rounded-full">
                      Most Requested
                    </span>
                  )}
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <h2 className="font-display font-bold text-xl leading-snug">{s.title}</h2>
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <p className="text-xs font-semibold text-[#B4690E]">✦ {s.mode}</p>
                  <p className="text-sm text-stone-600 leading-relaxed">{s.description}</p>

                  {s.included?.length > 0 && (
                    <ul className="space-y-1.5 pt-2 border-t border-amber-100">
                      {s.included.slice(0, 3).map((inc) => (
                        <li key={inc} className="flex items-center gap-2 text-xs text-stone-700">
                          <CheckCircleIcon className="w-4 h-4 text-[#B4690E] shrink-0" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex gap-2.5">
                <button
                  type="button"
                  className="btn flex-1 text-sm !py-2"
                  onClick={() => handleBook(s)}
                >
                  Book Appointment
                </button>
                <button
                  type="button"
                  className="btn-outline text-xs !px-4 !py-2"
                  onClick={() => setDetailSvc(s)}
                >
                  Details
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {detailSvc && (
        <ServiceDetailsModal
          service={detailSvc}
          onClose={() => setDetailSvc(null)}
          onBook={handleBook}
        />
      )}

      {bookSvc && <BookModal service={bookSvc} onClose={() => setBookSvc(null)} />}
    </div>
  );
}
