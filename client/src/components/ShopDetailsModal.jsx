import useBodyScrollLock from '../hooks/useBodyScrollLock';
import { CheckCircleIcon, StarIcon, WhatsAppIcon } from './Icons';
import { CONTACT } from '../data';
import { Link } from 'react-router-dom';

export default function ShopDetailsModal({ product, onClose }) {
  useBodyScrollLock(Boolean(product));
  if (!product) return null;

  const whatsappMsg = encodeURIComponent(
    `Namaste Acharya Rekhaa Ji, I would like to enquire about "${product.title}" (${product.category}) from your Sacred Shop.`
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-modal-title"
    >
      <div
        className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border-t-4 border-gold relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="sticky top-3 float-right mr-3 z-10 w-9 h-9 rounded-full bg-maroon text-gold border border-gold flex items-center justify-center text-xl font-bold shadow-lg hover:bg-gold hover:text-maroon transition"
        >
          ×
        </button>

        <div className="relative h-56 sm:h-72 w-full overflow-hidden bg-[#320207]">
          <img
            src={product.image}
            alt={product.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-maroon/95 via-maroon/30 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="bg-gold text-maroon text-xs font-bold uppercase tracking-wider px-3 py-0.5 rounded-full">
                {product.category}
              </span>
              {product.badge && (
                <span className="bg-black/50 text-amber-200 border border-gold/50 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                  ✦ {product.badge}
                </span>
              )}
            </div>
            <h3 id="shop-modal-title" className="text-xl sm:text-3xl font-bold leading-snug">
              {product.title}
            </h3>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-5">
          {/* Authenticity & Rating Bar (No Rate) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-100">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              ✓ Abhimantrit by Acharya Rekhaa &amp; Ready
            </span>

            <div className="inline-flex items-center gap-1 text-sm font-bold text-maroon bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
              <StarIcon className="w-4 h-4 text-[#B4690E]" />
              <span>{product.rating} / 5.0</span>
            </div>
          </div>

          {/* Specs Grid */}
          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-orange-50/70 border border-amber-200 rounded-xl p-3">
              <p className="text-stone-500 font-semibold uppercase tracking-wider">Deity / Planet</p>
              <p className="text-maroon font-bold mt-1">{product.rulingPlanet}</p>
            </div>
            <div className="bg-orange-50/70 border border-amber-200 rounded-xl p-3">
              <p className="text-stone-500 font-semibold uppercase tracking-wider">Origin</p>
              <p className="text-maroon font-bold mt-1">{product.origin}</p>
            </div>
            <div className="bg-orange-50/70 border border-amber-200 rounded-xl p-3">
              <p className="text-stone-500 font-semibold uppercase tracking-wider">Material</p>
              <p className="text-maroon font-bold mt-1">{product.material}</p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="font-display font-bold text-maroon text-base mb-1.5">
              Sacred Significance &amp; Details
            </h4>
            <p className="text-stone-700 text-sm sm:text-base leading-relaxed">
              {product.fullDetails}
            </p>
          </div>

          {/* Benefits */}
          {product.benefits?.length > 0 && (
            <div className="bg-orange-50/70 border border-amber-200 rounded-xl p-4">
              <h4 className="font-display font-bold text-maroon text-sm uppercase tracking-wide mb-2.5">
                Key Spiritual &amp; Vastu Benefits
              </h4>
              <ul className="grid sm:grid-cols-2 gap-2">
                {product.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-sm text-stone-700">
                    <CheckCircleIcon className="w-4 h-4 text-[#B4690E] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* How to Use & In the Box */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="border border-amber-200 rounded-xl p-4 bg-amber-50/30">
              <h4 className="font-display font-bold text-maroon text-xs uppercase tracking-wider mb-1.5">
                ✦ Vidhi / How To Use
              </h4>
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">{product.howToUse}</p>
            </div>
            <div className="border border-amber-200 rounded-xl p-4 bg-amber-50/30">
              <h4 className="font-display font-bold text-maroon text-xs uppercase tracking-wider mb-1.5">
                ✦ Included In Package
              </h4>
              <ul className="space-y-1 text-xs sm:text-sm text-stone-700">
                {product.inBox.map((item) => (
                  <li key={item}>✓ {item}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-stone-200 flex flex-col sm:flex-row gap-3">
            <a
              href={`https://wa.me/${CONTACT.whatsapp}?text=${whatsappMsg}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#25D366] text-white font-bold px-5 py-2.5 rounded-lg hover:bg-[#1fb857] transition shadow text-sm sm:text-base"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>Enquire on WhatsApp</span>
            </a>
            <Link
              to="/contact"
              onClick={onClose}
              className="btn flex-1 text-sm sm:text-base"
            >
              Send Inquiry
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
