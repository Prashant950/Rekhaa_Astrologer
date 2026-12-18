import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useServices } from '../context/ServicesContext';
import BookModal from './BookModal';
import ServiceDetailsModal from './ServiceDetailsModal';

export default function ServiceGrid({ limit, filter }) {
  const { services: list } = useServices();
  const [cat, setCat] = useState('All');
  const [search, setSearch] = useState('');
  const [detailSvc, setDetailSvc] = useState(null);
  const [bookSvc, setBookSvc] = useState(null);
  const { user, setModal } = useAuth();

  const cats = ['All', ...new Set(list.map((s) => s.category))];

  const shown = list
    .filter((s) => cat === 'All' || s.category === cat)
    .filter((s) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        s.title.toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q) ||
        (s.category || '').toLowerCase().includes(q)
      );
    })
    .slice(0, limit || 999);

  const handleBookClick = (service) => {
    setDetailSvc(null);
    if (!user) {
      toast('Please sign in or register to book your appointment', { icon: '🙏' });
      setModal(true);
      return;
    }
    setBookSvc(service);
  };

  return (
    <div>
      {filter && (
        <div className="mb-8 space-y-4">
          <div className="max-w-md mx-auto">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Vedic Astrologer, Vastu, Palmist, Numerologist, Reiki..."
              className="inp !rounded-full !px-5 shadow-sm"
            />
          </div>
          <div className="flex gap-2 flex-wrap justify-center">
            {cats.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold border-2 transition-all ${
                  cat === c
                    ? 'bg-maroon text-gold border-maroon shadow-md'
                    : 'bg-white text-maroon border-gold/60 hover:border-gold hover:bg-amber-50'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {shown.length === 0 ? (
        <div className="card p-8 text-center text-stone-600 max-w-md mx-auto">
          <p className="font-semibold text-maroon mb-2">No matching services found</p>
          <button
            type="button"
            className="btn !py-1.5 text-sm"
            onClick={() => {
              setCat('All');
              setSearch('');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {shown.map((s) => (
            <article
              key={s._id}
              className="group card overflow-hidden flex flex-col hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300"
            >
              <div className="relative h-56 w-full overflow-hidden bg-[#320207]">
                <img
                  src={s.image}
                  alt={s.title}
                  loading="lazy"
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 bg-maroon/95 text-gold border border-gold/60 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow">
                  {s.category}
                </span>
                {s.popular && (
                  <span className="absolute top-3 right-3 bg-gold text-maroon text-xs font-bold px-2.5 py-1 rounded-full shadow">
                    ★ Most Requested
                  </span>
                )}
                <span className="absolute bottom-3 left-3 text-[11px] font-semibold text-amber-100 bg-black/50 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/15">
                  ✦ {s.mode}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-xl text-maroon group-hover:text-[#B4690E] transition-colors">
                    {s.title}
                  </h3>
                  <p className="text-sm text-stone-600 mt-2 leading-relaxed line-clamp-3">
                    {s.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-amber-100">
                  <button
                    type="button"
                    className="btn w-full text-sm !py-2.5 shadow-sm"
                    onClick={() => setDetailSvc(s)}
                  >
                    View Details →
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {detailSvc && (
        <ServiceDetailsModal
          service={detailSvc}
          onClose={() => setDetailSvc(null)}
          onBook={handleBookClick}
        />
      )}

      {bookSvc && <BookModal service={bookSvc} onClose={() => setBookSvc(null)} />}
    </div>
  );
}
