import { useState } from 'react';
import { SHOP_CATEGORIES, SHOP_PRODUCTS } from '../shopData';
import ShopDetailsModal from '../components/ShopDetailsModal';
import { ShoppingBagIcon, StarIcon } from '../components/Icons';

export default function Shop() {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);

  const filtered = SHOP_PRODUCTS.filter(
    (p) => category === 'All' || p.category === category
  ).filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.shortDesc.toLowerCase().includes(q)
    );
  });

  return (
    <div className="pt-[76px] sm:pt-[82px] min-h-screen bg-gradient-to-b from-amber-50/60 via-stone-50 to-orange-50/40">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-maroon via-[#6d0a15] to-maroon text-white py-10 sm:py-14 border-b-4 border-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-widest text-gold bg-black/30 border border-gold/50 px-3.5 py-1 rounded-full">
            <ShoppingBagIcon className="w-3.5 h-3.5" />
            Abhimantrit &amp; Certified Sacred Store
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold mt-3">
            Acharya Rekhaa Sacred Shop
          </h1>
          <p className="text-amber-100/90 max-w-2xl mx-auto mt-2.5 text-sm sm:text-base">
            Authentic Rudraksha, Gemstones, Healing Bracelets, Shree Yantras, Hawan Samagri, Vastu Remedies &amp; Dhan Potali.
          </p>
        </div>
      </section>

      {/* Vibrant Compact Filter Bar (Great on Mobile & Desktop) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-12">
        <div className="rounded-2xl shadow-md border border-gold/50 bg-gradient-to-r from-maroon via-[#5d0610] to-maroon p-4 sm:p-6 mb-8 text-white space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-gold flex items-center gap-2">
                <span>✦</span> Browse Sacred Categories
              </h2>
              <p className="text-xs text-amber-100/80 mt-0.5">
                Tap a category below or search — open <b>View Details</b> for full benefits &amp; vidhi.
              </p>
            </div>
            <div className="w-full md:w-80">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Rudraksha, Yantra, Potali..."
                className="w-full rounded-full bg-white/95 text-stone-900 placeholder:text-stone-500 px-4 py-2 text-sm outline-none border-2 border-gold/60 focus:border-gold shadow-sm"
              />
            </div>
          </div>

          {/* Horizontal swipeable pills on mobile, wrapped on tablet/desktop */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {SHOP_CATEGORIES.map((cat) => {
              const count =
                cat === 'All'
                  ? SHOP_PRODUCTS.length
                  : SHOP_PRODUCTS.filter((p) => p.category === cat).length;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold border transition-all ${
                    active
                      ? 'bg-gold text-maroon border-gold shadow-md scale-[1.03]'
                      : 'bg-[#320207]/85 text-amber-100 border-gold/40 hover:border-gold hover:text-gold'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                      active ? 'bg-maroon text-gold' : 'bg-gold/20 text-gold'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="card p-10 text-center max-w-md mx-auto">
            <p className="font-bold text-maroon text-lg mb-2">No products match your filter</p>
            <button
              type="button"
              className="btn text-sm"
              onClick={() => {
                setCategory('All');
                setSearch('');
              }}
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {filtered.map((p) => (
              <article
                key={p.id}
                className="group card overflow-hidden flex flex-col justify-between bg-gradient-to-b from-white to-amber-50/40 hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300"
              >
                <div>
                  <div className="relative h-56 sm:h-60 w-full overflow-hidden bg-[#320207]">
                    <img
                      src={p.image}
                      alt={p.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                    <span className="absolute top-3 left-3 bg-maroon/95 text-gold border border-gold/60 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow">
                      {p.category}
                    </span>
                    {p.badge && (
                      <span className="absolute top-3 right-3 bg-gold text-maroon text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow">
                        ✦ {p.badge}
                      </span>
                    )}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                      <span className="inline-flex items-center gap-1 text-xs font-bold bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/15">
                        <StarIcon className="w-3.5 h-3.5 text-gold" /> {p.rating}
                      </span>
                      <span className="text-[11px] font-medium text-amber-200 bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/15">
                        {p.origin}
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="font-display font-bold text-lg sm:text-xl text-maroon group-hover:text-[#B4690E] transition-colors leading-snug">
                      {p.title}
                    </h3>
                    <p className="text-sm text-stone-600 mt-2 leading-relaxed line-clamp-2">
                      {p.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-amber-100">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(p)}
                    className="btn w-full !py-2.5 text-sm shadow-sm"
                  >
                    View Details →
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedProduct && (
        <ShopDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
