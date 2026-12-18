export default function Logo({ size = 'nav', className = '' }) {
  const heightClass =
    size === 'footer'
      ? 'h-14 sm:h-16'
      : size === 'drawer'
      ? 'h-12'
      : 'h-14 sm:h-16';

  return (
    <div className={`inline-flex items-center shrink-0 select-none ${className}`}>
      <img
        src="/images/logo.png"
        alt="Acharya Rekhaa — Awaken | Align | Transform"
        className={`${heightClass} w-auto object-contain drop-shadow-[0_2px_10px_rgba(246,171,35,0.35)] transition-transform duration-300 hover:scale-[1.03]`}
      />
    </div>
  );
}
