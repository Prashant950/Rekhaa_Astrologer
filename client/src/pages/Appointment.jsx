import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import { ACHARYA_REKHAA, CONTACT } from '../data';
import { useAuth } from '../context/AuthContext';
import { useServices, emitLocalSync } from '../context/ServicesContext';
import RobotVerify from '../components/RobotVerify';
import { CheckCircleIcon, MailIcon, PhoneIcon, StarIcon } from '../components/Icons';

const todayISO = () => new Date().toISOString().split('T')[0];

function validateAppointmentField(field, value) {
  const v = String(value || '').trim();
  switch (field) {
    case 'fullName':
      if (!v) return 'Full name is required';
      if (v.length < 2) return 'Full name must be at least 2 characters';
      if (!/^[a-zA-Z\s.'-]+$/.test(v)) return 'Name should contain only letters and spaces';
      return '';
    case 'mobile': {
      const digits = v.replace(/\D/g, '');
      if (!digits) return 'Mobile number is required';
      if (!/^[6-9]\d{9}$/.test(digits)) return 'Enter a valid 10-digit Indian mobile number';
      return '';
    }
    case 'service':
      if (!v) return 'Please select a service';
      return '';
    case 'date':
      if (!v) return 'Please select a preferred appointment date';
      if (v < todayISO()) return 'Please select today or a future date';
      return '';
    case 'birthOrAddress':
      if (v && v.length < 3) return 'Please enter at least 3 characters or leave blank';
      return '';
    case 'note':
      if (v.length > 800) return 'Note cannot exceed 800 characters';
      return '';
    case 'captchaToken':
      if (!v) return 'Please verify that you are not a robot';
      return '';
    default:
      return '';
  }
}

export default function Appointment() {
  const { state } = useLocation();
  const { user, setModal } = useAuth();
  const { services } = useServices();
  const [selectedServiceId, setSelectedServiceId] = useState(state?.serviceId || '');
  const [fullName, setFullName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [mode, setMode] = useState('In-Person / Kendra Visit');
  const [date, setDate] = useState('');
  const [birthOrAddress, setBirthOrAddress] = useState('');
  const [note, setNote] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [busy, setBusy] = useState(false);
  const [bookedInfo, setBookedInfo] = useState(null);

  useEffect(() => {
    if (user?.name && !fullName) setFullName(user.name);
    if (user?.mobile && !mobile) setMobile(user.mobile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (!services.length) return;
    if (state?.serviceTitle) {
      const match = services.find((s) => s.title === state.serviceTitle);
      if (match) {
        setSelectedServiceId(match._id);
        return;
      }
    }
    const stillExists = services.some((s) => s._id === selectedServiceId);
    if (!stillExists) {
      setSelectedServiceId(services[0]._id);
    }
  }, [services, state, selectedServiceId]);

  const activeService =
    services.find((s) => s._id === selectedServiceId) || services[0];

  const setAndValidate = (field, setter) => (rawVal) => {
    const val = field === 'mobile' ? String(rawVal).replace(/\D/g, '').slice(0, 10) : rawVal;
    setter(val);
    if (touched[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateAppointmentField(field, val) }));
    }
  };

  const handleBlur = (field, val) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateAppointmentField(field, val) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const values = {
      fullName,
      mobile,
      service: selectedServiceId,
      date,
      birthOrAddress,
      note,
      captchaToken,
    };

    const nextTouched = {};
    const nextErrors = {};
    for (const key of Object.keys(values)) {
      nextTouched[key] = true;
      const err = validateAppointmentField(key, values[key]);
      if (err) nextErrors[key] = err;
    }

    setTouched(nextTouched);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error('Please fix the highlighted errors before confirming.');
      return;
    }

    if (!user) {
      toast('Please sign in or register to confirm your appointment', { icon: '🙏' });
      setModal(true);
      return;
    }

    try {
      setBusy(true);
      const compiledNote = [
        `Name: ${fullName.trim()}`,
        `Mobile: ${mobile.trim()}`,
        `Mode: ${mode}`,
        `Acharya: ${ACHARYA_REKHAA.name}`,
        birthOrAddress.trim() ? `Details: ${birthOrAddress.trim()}` : '',
        note.trim(),
      ]
        .filter(Boolean)
        .join(' | ');

      await api.post('/user/appointments', {
        service: activeService._id,
        date,
        time: 'As Scheduled',
        note: compiledNote,
      });

      emitLocalSync('appointments_updated');
      toast.success('Appointment confirmed! View it in your Dashboard.');
      setBookedInfo({
        fullName: fullName.trim(),
        mobile: mobile.trim(),
        service: activeService.title,
        astrologer: ACHARYA_REKHAA.name,
        mode,
        date,
      });
      setNote('');
      setBirthOrAddress('');
      setDate('');
      setErrors({});
      setTouched({});
      setCaptchaReset((k) => k + 1);
    } catch (er) {
      toast.error(er.response?.data?.message || 'Booking failed. Please ensure backend is running.');
    } finally {
      setBusy(false);
    }
  };

  const errClass = (f) =>
    touched[f] && errors[f] ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : '';

  return (
    <div className="pt-[76px] sm:pt-[82px] min-h-screen bg-stone-50">
      <section className="bg-gradient-to-r from-maroon via-[#6d0a15] to-maroon text-white py-12 sm:py-16 border-b-4 border-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-gold">
            ✦ Personal Guidance &amp; Healing Session ✦
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold mt-2">Book Your Appointment</h1>
          <p className="text-amber-100/85 max-w-2xl mx-auto mt-3 text-sm sm:text-base">
            Schedule a personal consultation with <b>{ACHARYA_REKHAA.name}</b> for Vedic Astrology, Vastu, Palmistry, Numerology, Reiki Healing, or Relationship Counseling.
          </p>

          <div className="max-w-3xl mx-auto mt-7 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            {[
              ['1. Choose Service', 'Select from 6 holistic specialties'],
              ['2. Pick Preferred Date', 'Choose In-Person, Home, or Video Call'],
              ['3. Instant Confirmation', 'Track status anytime in Dashboard'],
            ].map(([t, s]) => (
              <div key={t} className="bg-white/10 border border-gold/40 rounded-xl px-4 py-3">
                <p className="text-gold font-bold text-sm">{t}</p>
                <p className="text-xs text-amber-100/80 mt-0.5">{s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid lg:grid-cols-12 gap-8 items-start">
        {/* Main Booking Form */}
        <div className="lg:col-span-8">
          {bookedInfo && (
            <div className="mb-6 bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-5 flex items-start gap-3">
              <CheckCircleIcon className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-sm text-emerald-900">
                <p className="font-bold text-base">Appointment Confirmed! ॥ शुभं भवतु ॥</p>
                <p className="mt-1">
                  Thank you, <b>{bookedInfo.fullName}</b> ({bookedInfo.mobile}) —{' '}
                  <b>{bookedInfo.service}</b> with <b>{bookedInfo.astrologer}</b> ({bookedInfo.mode}) on{' '}
                  <b>{bookedInfo.date}</b>.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="card p-5 sm:p-8 space-y-6">
            <h2 className="font-display font-bold text-2xl text-maroon border-b border-amber-100 pb-3">
              Schedule Your Session with Acharya Rekhaa
            </h2>

            {/* Full Name + Mobile Number side by side */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="appt-fullname" className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  Full Name *
                </label>
                <input
                  id="appt-fullname"
                  type="text"
                  className={`inp ${errClass('fullName')}`}
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setAndValidate('fullName', setFullName)(e.target.value)}
                  onBlur={handleBlur('fullName', fullName)}
                />
                {touched.fullName && errors.fullName && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="appt-mobile" className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  Mobile Number (10 Digits) *
                </label>
                <input
                  id="appt-mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  className={`inp ${errClass('mobile')}`}
                  placeholder="9876543210"
                  value={mobile}
                  onChange={(e) => setAndValidate('mobile', setMobile)(e.target.value)}
                  onBlur={handleBlur('mobile', mobile)}
                />
                {touched.mobile && errors.mobile && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.mobile}</p>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="appt-service" className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  Select Service *
                </label>
                <select
                  id="appt-service"
                  className={`inp ${errClass('service')}`}
                  value={selectedServiceId}
                  onChange={(e) => setAndValidate('service', setSelectedServiceId)(e.target.value)}
                  onBlur={handleBlur('service', selectedServiceId)}
                >
                  {services.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.title}
                    </option>
                  ))}
                </select>
                {touched.service && errors.service && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.service}</p>
                )}
              </div>

              <div>
                <label htmlFor="appt-date" className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  Select Date *
                </label>
                <input
                  id="appt-date"
                  type="date"
                  min={todayISO()}
                  className={`inp ${errClass('date')}`}
                  value={date}
                  onChange={(e) => setAndValidate('date', setDate)(e.target.value)}
                  onBlur={handleBlur('date', date)}
                />
                {touched.date && errors.date && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.date}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-2">
                Consultation Mode *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {['In-Person / Kendra Visit', 'Home / Site Visit', 'Online Video Call'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`px-3.5 py-2.5 rounded-xl border-2 text-sm font-semibold transition ${
                      mode === m
                        ? 'bg-maroon text-gold border-maroon shadow'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-gold'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="appt-details" className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                Birth Details (DOB / Place) or Home/Office Address
              </label>
              <input
                id="appt-details"
                type="text"
                className={`inp ${errClass('birthOrAddress')}`}
                placeholder="e.g., 14 Aug 1995, Lucknow OR Property Address for Vastu"
                value={birthOrAddress}
                onChange={(e) => setAndValidate('birthOrAddress', setBirthOrAddress)(e.target.value)}
                onBlur={handleBlur('birthOrAddress', birthOrAddress)}
              />
              {touched.birthOrAddress && errors.birthOrAddress && (
                <p className="text-xs text-red-600 mt-1 font-medium">{errors.birthOrAddress}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="appt-note" className="block text-xs font-bold uppercase tracking-wider text-maroon">
                  Your Question or Intention (Optional)
                </label>
                <span className="text-xs text-stone-500">{note.length}/800</span>
              </div>
              <textarea
                id="appt-note"
                rows={4}
                maxLength={800}
                className={`inp ${errClass('note')}`}
                placeholder="Share your career, relationship, Vastu, or healing questions for Acharya Rekhaa..."
                value={note}
                onChange={(e) => setAndValidate('note', setNote)(e.target.value)}
                onBlur={handleBlur('note', note)}
              />
              {touched.note && errors.note && (
                <p className="text-xs text-red-600 mt-1 font-medium">{errors.note}</p>
              )}
            </div>

            {/* Anti-Bot Human Verification directly below Question/Intention */}
            <RobotVerify
              resetKey={captchaReset}
              error={touched.captchaToken ? errors.captchaToken : ''}
              onVerify={(tok) => {
                setCaptchaToken(tok);
                if (touched.captchaToken) {
                  setErrors((prev) => ({
                    ...prev,
                    captchaToken: validateAppointmentField('captchaToken', tok),
                  }));
                }
              }}
            />

            <button className="btn w-full text-base py-3" disabled={busy}>
              {busy
                ? 'Confirming Your Appointment...'
                : user
                ? 'Confirm Appointment'
                : 'Confirm Appointment'}
            </button>
          </form>
        </div>

        {/* Right Summary Sidebar — Real Acharya Rekhaa Profile */}
        <aside className="lg:col-span-4 space-y-6">
          {activeService && (
            <div className="card overflow-hidden">
              <img
                src={activeService.image}
                alt={activeService.title}
                className="h-44 w-full object-cover"
              />
             
            </div>
          )}

          {/* Real Consulting Acharya: Acharya Rekhaa */}
          <div className="card overflow-hidden">
            <div className="bg-maroon px-5 py-3 border-b border-gold/40">
              <p className="text-xs font-bold uppercase tracking-widest text-gold">
                ✦ Your Consulting Acharya ✦
              </p>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={ACHARYA_REKHAA.image}
                  alt={ACHARYA_REKHAA.name}
                  className="w-16 h-16 rounded-full object-cover object-top border-2 border-gold shadow shrink-0"
                />
                <div className="min-w-0">
                  <h4 className="font-display font-bold text-lg text-maroon truncate">
                    {ACHARYA_REKHAA.name}
                  </h4>
                  <p className="text-xs text-[#B4690E] font-semibold leading-snug">
                    {ACHARYA_REKHAA.role}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 mt-1">
                    <StarIcon className="w-3.5 h-3.5 text-gold" />
                    {ACHARYA_REKHAA.rating} • {ACHARYA_REKHAA.experience} • {ACHARYA_REKHAA.consultations} Guided
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {ACHARYA_REKHAA.bio}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {ACHARYA_REKHAA.specializations.map((sp) => (
                  <span
                    key={sp}
                    className="text-[11px] font-semibold bg-amber-50 text-maroon border border-amber-200 px-2.5 py-0.5 rounded-full"
                  >
                    {sp}
                  </span>
                ))}
              </div>

              <div className="pt-3 border-t border-amber-100 space-y-1.5 text-xs">
                <a
                  href={`tel:${ACHARYA_REKHAA.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 font-bold text-maroon hover:text-[#B4690E] transition"
                >
                  <PhoneIcon className="w-3.5 h-3.5 text-[#B4690E]" />
                  <span>{ACHARYA_REKHAA.phone}</span>
                </a>
                <a
                  href={`mailto:${ACHARYA_REKHAA.email}`}
                  className="flex items-center gap-2 text-stone-700 hover:text-maroon transition break-all"
                >
                  <MailIcon className="w-3.5 h-3.5 text-[#B4690E]" />
                  <span>{ACHARYA_REKHAA.email}</span>
                </a>
              </div>
            </div>
          </div>

          <div className="bg-maroon text-white rounded-2xl p-5 border-2 border-gold space-y-2.5">
            <h4 className="font-display font-bold text-gold text-base">Need Direct Assistance?</h4>
            <p className="text-xs text-amber-100/85 leading-relaxed">
              Reach out to Acharya Rekhaa’s desk directly for urgent consultation support.
            </p>
            <a
              href={`tel:${CONTACT.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 text-sm font-bold text-gold hover:underline"
            >
              <PhoneIcon className="w-4 h-4" />
              {CONTACT.phone}
            </a>
          </div>
        </aside>
      </section>
    </div>
  );
}
