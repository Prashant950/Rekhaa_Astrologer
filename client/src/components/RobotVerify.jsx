import { useEffect, useRef, useState } from 'react';

export default function RobotVerify({ onVerify, resetKey = 0, error = '' }) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'checking' | 'verified' | 'expired'
  const [honeypot, setHoneypot] = useState('');
  const mountTimeRef = useRef(Date.now());
  const timerRef = useRef(null);
  const expireRef = useRef(null);

  useEffect(() => {
    setStatus('idle');
    setHoneypot('');
    mountTimeRef.current = Date.now();
    onVerify('');
    return () => {
      clearTimeout(timerRef.current);
      clearTimeout(expireRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  const handleCheck = (e) => {
    if (status === 'checking' || status === 'verified') return;

    // Anti-bot checks: require genuine user interaction and empty honeypot
    const elapsed = Date.now() - mountTimeRef.current;
    if (!e.isTrusted || honeypot !== '' || elapsed < 250) {
      return;
    }

    setStatus('checking');
    clearTimeout(timerRef.current);
    clearTimeout(expireRef.current);

    timerRef.current = setTimeout(() => {
      const token = `v2_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      setStatus('verified');
      onVerify(token);

      // Expire verification after 2 minutes just like real reCAPTCHA
      expireRef.current = setTimeout(() => {
        setStatus('expired');
        onVerify('');
      }, 120000);
    }, 650);
  };

  return (
    <div className="space-y-1.5">
      {/* Hidden anti-bot honeypot field */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`hp-${resetKey}`}>Leave this field empty</label>
        <input
          id={`hp-${resetKey}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => {
            setHoneypot(e.target.value);
            if (e.target.value) {
              setStatus('idle');
              onVerify('');
            }
          }}
        />
      </div>

      <div
        className={`w-full max-w-[304px] rounded-[4px] bg-[#f9f9f9] border px-3.5 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.08)] flex items-center justify-between gap-3 select-none ${
          error ? 'border-red-500' : 'border-[#d3d3d3]'
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            role="checkbox"
            aria-checked={status === 'verified'}
            aria-label="I'm not a robot"
            onClick={handleCheck}
            className={`w-7 h-7 rounded-[3px] flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-blue-400 ${
              status === 'verified'
                ? 'bg-transparent border-0'
                : status === 'checking'
                ? 'bg-transparent border-0'
                : 'bg-white border-2 border-[#c1c1c1] hover:border-[#8f8f8f]'
            }`}
          >
            {status === 'checking' && (
              <span className="w-6 h-6 rounded-full border-[3px] border-blue-500 border-t-transparent animate-spin" />
            )}
            {status === 'verified' && (
              <svg viewBox="0 0 24 24" className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
          </button>

          <div>
            <button
              type="button"
              onClick={handleCheck}
              className="text-[14px] font-medium text-[#222] text-left leading-tight cursor-pointer"
            >
              I&apos;m not a robot
            </button>
            {status === 'expired' && (
              <p className="text-[10px] text-red-600 leading-tight mt-0.5">
                Verification expired. Check again.
              </p>
            )}
          </div>
        </div>

        {/* Right Verification Emblem */}
        <div className="flex flex-col items-center text-center shrink-0">
          <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
            <path
              fill="#1c64f2"
              d="M16 4a12 12 0 0 1 10.39 6H22l5 5 5-5h-3.11A14 14 0 0 0 16 2v2z"
            />
            <path
              fill="#4285f4"
              d="M6.46 9.5A11.95 11.95 0 0 1 16 4V2a14 14 0 0 0-11.2 5.6l1.66 1.9z"
            />
            <path
              fill="#a3a3a3"
              d="M27.54 22.5A12 12 0 0 1 6 16H9l-4.5-5L0 16h3a14 14 0 0 0 25.86 7.4l-1.32-.9z"
            />
          </svg>
          <span className="text-[9px] text-[#555] font-medium leading-none mt-0.5">
            reCAPTCHA
          </span>
          <span className="text-[8px] text-[#777] leading-none mt-0.5">
            Privacy - Terms
          </span>
        </div>
      </div>

      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
    </div>
  );
}
