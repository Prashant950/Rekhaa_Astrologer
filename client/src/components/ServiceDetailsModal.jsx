import useBodyScrollLock from '../hooks/useBodyScrollLock';
import { CheckCircleIcon } from './Icons';

export default function ServiceDetailsModal({ service, onClose, onBook }) {
  useBodyScrollLock(Boolean(service));
  if (!service) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
    >
      <div
        className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border-t-4 border-gold relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="sticky top-3 float-right mr-3 z-10 w-9 h-9 rounded-full bg-maroon text-gold border border-gold flex items-center justify-center text-xl font-bold shadow-lg hover:bg-gold hover:text-maroon transition"
        >
          ×
        </button>

        <div className="relative h-52 sm:h-64 w-full overflow-hidden bg-[#320207]">
          <img
            src={service.image}
            alt={service.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-maroon/90 via-maroon/30 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <span className="inline-block bg-gold text-maroon text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-2">
              {service.category}
            </span>
            <h3 id="service-modal-title" className="text-2xl sm:text-3xl font-bold leading-snug">
              {service.title}
            </h3>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap gap-3 text-xs sm:text-sm">
            <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-maroon px-3 py-1.5 rounded-lg font-medium">
              <span>✦</span>
              <span>Mode: {service.mode || 'In-Person / Online'}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-maroon px-3 py-1.5 rounded-lg font-medium">
              <span>✦</span>
              <span>With Acharya Rekhaa</span>
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-maroon text-base mb-1.5">
              About This Consultation &amp; Guidance
            </h4>
            <p className="text-stone-700 text-sm sm:text-base leading-relaxed">
              {service.fullDetails || service.description}
            </p>
          </div>

          {service.benefits?.length > 0 && (
            <div className="bg-orange-50/70 border border-amber-200 rounded-xl p-4">
              <h4 className="font-display font-bold text-maroon text-sm uppercase tracking-wide mb-2.5">
                Key Spiritual Benefits
              </h4>
              <ul className="grid sm:grid-cols-2 gap-2">
                {service.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-sm text-stone-700">
                    <CheckCircleIcon className="w-4 h-4 text-[#B4690E] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {service.included?.length > 0 && (
            <div>
              <h4 className="font-display font-bold text-maroon text-sm uppercase tracking-wide mb-2">
                What Is Included
              </h4>
              <div className="flex flex-wrap gap-2">
                {service.included.map((inc) => (
                  <span
                    key={inc}
                    className="text-xs font-medium bg-stone-100 text-stone-800 border border-stone-200 px-3 py-1 rounded-full"
                  >
                    ✓ {inc}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-stone-200 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              className="btn flex-1 text-sm sm:text-base"
              onClick={() => onBook(service)}
            >
              Book Appointment
            </button>
            <button
              type="button"
              className="btn-outline sm:w-36 text-sm"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
