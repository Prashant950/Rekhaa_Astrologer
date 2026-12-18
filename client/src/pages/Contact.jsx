import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api';
import { CONTACT } from '../data';
import { useServices } from '../context/ServicesContext';
import RobotVerify from '../components/RobotVerify';
import {
  CheckCircleIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsAppIcon,
} from '../components/Icons';

const INITIAL = {
  name: '',
  email: '',
  phone: '',
  service: '',
  subject: '',
  message: '',
};

const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(field, value) {
  const v = String(value || '').trim();
  switch (field) {
    case 'name':
      if (!v) return 'Full name is required';
      if (v.length < 2) return 'Name must be at least 2 characters';
      if (!/^[a-zA-Z\s.'-]+$/.test(v)) return 'Name should contain only letters and spaces';
      return '';
    case 'email':
      if (!v) return 'Email address is required';
      if (!emailRx.test(v)) return 'Please enter a valid email address';
      return '';
    case 'phone': {
      const digits = v.replace(/\D/g, '');
      if (!digits) return 'Mobile number is required';
      if (!/^[6-9]\d{9}$/.test(digits)) return 'Enter a valid 10-digit Indian mobile number';
      return '';
    }
    case 'service':
      if (!v) return 'Please select a service or inquiry type';
      return '';
    case 'subject':
      if (!v) return 'Subject is required';
      if (v.length < 3) return 'Subject must be at least 3 characters';
      return '';
    case 'message':
      if (!v) return 'Message is required';
      if (v.length < 10) return 'Please write at least 10 characters';
      if (v.length > 1000) return 'Message must not exceed 1000 characters';
      return '';
    case 'captchaToken':
      if (!v) return 'Please verify that you are not a robot';
      return '';
    default:
      return '';
  }
}

export default function Contact() {
  const { services } = useServices();
  const [form, setForm] = useState(INITIAL);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [busy, setBusy] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const handleChange = (field) => (e) => {
    let val = e.target.value;
    if (field === 'phone') {
      val = val.replace(/\D/g, '').slice(0, 10);
    }
    const next = { ...form, [field]: val };
    setForm(next);
    if (touched[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, val) }));
    }
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, form[field]) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const allFields = [...Object.keys(INITIAL), 'captchaToken'];
    const nextErrors = {};
    const nextTouched = {};

    for (const k of allFields) {
      nextTouched[k] = true;
      const val = k === 'captchaToken' ? captchaToken : form[k];
      const err = validateField(k, val);
      if (err) nextErrors[k] = err;
    }

    setTouched(nextTouched);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error('Please fix the highlighted errors before submitting.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      service: form.service,
      subject: form.subject.trim(),
      message: form.message.trim(),
      captchaToken,
    };

    try {
      setBusy(true);
      let savedRes = null;

      try {
        const res = await api.post('/contact', payload);
        savedRes = res.data;
      } catch (err) {
        if (err.response && err.response.status >= 400 && err.response.status < 500) {
          throw err;
        }
        const localRes = await fetch('/local-api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const localJson = await localRes.json();
        if (!localRes.ok) {
          throw new Error(localJson.message || 'Unable to save message');
        }
        savedRes = localJson;
      }

      toast.success(savedRes?.message || 'Message sent and saved successfully!');
      setSubmittedData(savedRes?.contact || payload);
      setForm(INITIAL);
      setErrors({});
      setTouched({});
      setCaptchaReset((k) => k + 1);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Could not send message. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const errClass = (f) => (touched[f] && errors[f] ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : '');

  return (
    <div className="pt-[76px] sm:pt-[82px] min-h-screen bg-stone-50">
      <section className="bg-gradient-to-r from-maroon via-[#6d0a15] to-maroon text-white py-12 sm:py-16 border-b-4 border-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-gold">
            ✦ Connect With Acharya Rekhaa ✦
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold mt-2">Contact Us</h1>
          <p className="text-amber-100/85 max-w-2xl mx-auto mt-3 text-sm sm:text-base">
            Have a question about Vedic Astrology, Vastu, Palmistry, Numerology, Reiki Healing, Relationship Counseling, or Sacred Shop items? Reach out anytime.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Contact Info Cards */}
        <div className="lg:col-span-5 space-y-5">
          <div className="card p-6 space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#B4690E]">
                Sacred Kendra Desk
              </span>
              <h2 className="font-display font-bold text-2xl text-maroon mt-1">
                Visit or Call Us Directly
              </h2>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-orange-50/70 border border-amber-200">
                <MapPinIcon className="w-5 h-5 text-maroon shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-maroon">Kendra Address</p>
                  <p className="text-stone-600 mt-0.5 leading-relaxed">{CONTACT.address}</p>
                </div>
              </div>

              <a
                href={`tel:${CONTACT.phone.replace(/\s+/g, '')}`}
                className="flex items-start gap-3.5 p-3.5 rounded-xl bg-orange-50/70 border border-amber-200 hover:border-gold transition"
              >
                <PhoneIcon className="w-5 h-5 text-maroon shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-maroon">Direct Helpline</p>
                  <p className="text-stone-700 font-semibold mt-0.5">{CONTACT.phone}</p>
                </div>
              </a>

              <a
                href={`mailto:${CONTACT.email}`}
                className="flex items-start gap-3.5 p-3.5 rounded-xl bg-orange-50/70 border border-amber-200 hover:border-gold transition"
              >
                <MailIcon className="w-5 h-5 text-maroon shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-maroon">Email Support</p>
                  <p className="text-stone-700 mt-0.5 break-all">{CONTACT.email}</p>
                </div>
              </a>
            </div>

            <a
              href={`https://wa.me/${CONTACT.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] text-white font-bold py-3 px-4 rounded-xl hover:bg-[#1fb857] transition shadow"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Right Column: Fully Validated Contact Form */}
        <div className="lg:col-span-7">
          {submittedData && (
            <div className="mb-6 bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-5 flex items-start gap-3">
              <CheckCircleIcon className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-sm text-emerald-900">
                <p className="font-bold text-base">Thank you, {submittedData.name}!</p>
                <p className="mt-1">
                  Your inquiry regarding <b>{submittedData.service}</b> has been recorded in our system. Acharya Rekhaa’s desk will reach out on <b>{submittedData.phone}</b> shortly.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="card p-5 sm:p-8 space-y-5">
            <div>
              <h2 className="font-display font-bold text-2xl text-maroon">
                Send Us a Sacred Inquiry
              </h2>
              <p className="text-sm text-stone-600 mt-1">
                All fields marked with * are required. Your details remain 100% confidential.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="c-name" className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  Full Name *
                </label>
                <input
                  id="c-name"
                  type="text"
                  className={`inp ${errClass('name')}`}
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange('name')}
                  onBlur={handleBlur('name')}
                />
                {touched.name && errors.name && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="c-email" className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  Email Address *
                </label>
                <input
                  id="c-email"
                  type="email"
                  className={`inp ${errClass('email')}`}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange('email')}
                  onBlur={handleBlur('email')}
                />
                {touched.email && errors.email && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.email}</p>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="c-phone" className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  Mobile Number (10 Digits) *
                </label>
                <input
                  id="c-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  className={`inp ${errClass('phone')}`}
                  placeholder="9876543210"
                  value={form.phone}
                  onChange={handleChange('phone')}
                  onBlur={handleBlur('phone')}
                />
                {touched.phone && errors.phone && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="c-service" className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  Select Service *
                </label>
                <select
                  id="c-service"
                  className={`inp ${errClass('service')}`}
                  value={form.service}
                  onChange={handleChange('service')}
                  onBlur={handleBlur('service')}
                >
                  <option value="">-- Select Service --</option>
                  {services.map((s) => (
                    <option key={s._id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                  <option value="Sacred Shop Product Inquiry">Sacred Shop Product Inquiry</option>
                  <option value="General Inquiry">General Inquiry</option>
                </select>
                {touched.service && errors.service && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.service}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="c-subject" className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                Subject *
              </label>
              <input
                id="c-subject"
                type="text"
                className={`inp ${errClass('subject')}`}
                placeholder="e.g., Consultation for Vastu or Vedic Astrology"
                value={form.subject}
                onChange={handleChange('subject')}
                onBlur={handleBlur('subject')}
              />
              {touched.subject && errors.subject && (
                <p className="text-xs text-red-600 mt-1 font-medium">{errors.subject}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="c-message" className="block text-xs font-bold uppercase tracking-wider text-maroon">
                  Your Message *
                </label>
                <span className="text-xs text-stone-500">{form.message.length}/1000</span>
              </div>
              <textarea
                id="c-message"
                rows={4}
                maxLength={1000}
                className={`inp ${errClass('message')}`}
                placeholder="Share your questions, city, or birth details..."
                value={form.message}
                onChange={handleChange('message')}
                onBlur={handleBlur('message')}
              />
              {touched.message && errors.message && (
                <p className="text-xs text-red-600 mt-1 font-medium">{errors.message}</p>
              )}
            </div>

            {/* Anti-Bot Human Verification directly below Your Message */}
            <RobotVerify
              resetKey={captchaReset}
              error={touched.captchaToken ? errors.captchaToken : ''}
              onVerify={(tok) => {
                setCaptchaToken(tok);
                if (touched.captchaToken) {
                  setErrors((prev) => ({
                    ...prev,
                    captchaToken: validateField('captchaToken', tok),
                  }));
                }
              }}
            />

            <button className="btn w-full text-base py-3" disabled={busy}>
              {busy ? 'Sending Message...' : 'Send Message'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
