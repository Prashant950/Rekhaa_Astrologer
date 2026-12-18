import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import useBodyScrollLock from '../hooks/useBodyScrollLock';

const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthModal() {
  const { modal, setModal, login } = useAuth();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({
    name: '',
    email: '',
    mobile: '',
    identifier: '',
    password: '',
    otp: '',
    newPassword: '',
  });
  const [show, setShow] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);

  useBodyScrollLock(Boolean(modal));

  if (!modal) return null;

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const fail = (e) => {
    const m = e.response?.data?.message || 'Something went wrong';
    toast.error(m);
    if (m.includes('Register')) setMode('register');
  };
  const done = (d) => {
    login(d);
    toast.success('Welcome ' + d.user.name);
    setModal(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      setBusy(true);
      if (mode === 'login') {
        if (!f.identifier || !f.password) return toast.error('All fields required');
        if (!emailRx.test(f.identifier) && !/^[6-9]\d{9}$/.test(f.identifier)) {
          return toast.error('Enter valid email or 10 digit mobile');
        }
        done((await api.post('/user/login', { identifier: f.identifier, password: f.password })).data);
      } else if (mode === 'register') {
        if (f.name.trim().length < 3) return toast.error('Enter full name');
        if (!emailRx.test(f.email)) return toast.error('Enter valid email');
        if (f.password.length < 6) return toast.error('Password min 6 characters');
        done((await api.post('/user/register', { name: f.name, email: f.email, password: f.password, mobile: f.mobile })).data);
      } else if (!otpSent) {
        if (!emailRx.test(f.email)) return toast.error('Enter valid email');
        toast.success((await api.post('/user/forgot-password', { email: f.email })).data.message);
        setOtpSent(true);
      } else {
        if (!/^\d{6}$/.test(f.otp)) return toast.error('Enter 6 digit OTP');
        toast.success((await api.post('/user/reset-password', { email: f.email, otp: f.otp, newPassword: f.newPassword })).data.message);
        setMode('login');
        setOtpSent(false);
      }
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const pw = (k, ph) => (
    <div className="relative">
      <input
        className="inp pr-10"
        type={show ? 'text' : 'password'}
        placeholder={ph}
        value={f[k]}
        onChange={set(k)}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        className="absolute right-3 top-2.5 text-sm"
        aria-label="Toggle password visibility"
      >
        {show ? '🙈' : '👁'}
      </button>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={() => setModal(false)}
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="card w-full max-w-md max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-3.5 relative"
      >
        <button
          type="button"
          aria-label="Close"
          className="absolute right-3 top-3 w-8 h-8 rounded-full bg-stone-100 hover:bg-maroon hover:text-gold flex items-center justify-center text-xl font-bold transition"
          onClick={() => setModal(false)}
        >
          ×
        </button>

        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#B4690E]">॥ श्री गणेशाय नमः ॥</p>
          <h2 className="text-2xl font-bold text-maroon mt-0.5">
            {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Reset Password'}
          </h2>
        </div>

        {mode === 'register' && (
          <>
            <input className="inp" placeholder="Full Name *" value={f.name} onChange={set('name')} />
            <input className="inp" placeholder="Mobile Number (10 digits, optional)" maxLength={10} value={f.mobile} onChange={set('mobile')} />
          </>
        )}
        {mode === 'login' && (
          <input className="inp" placeholder="Mobile number or Email *" value={f.identifier} onChange={set('identifier')} />
        )}
        {mode !== 'login' && (
          <input className="inp" placeholder="Email Address *" value={f.email} onChange={set('email')} disabled={otpSent} />
        )}
        {mode !== 'forgot' && pw('password', 'Password *')}
        {mode === 'forgot' && otpSent && (
          <>
            <input className="inp" placeholder="Enter 6 digit OTP" maxLength={6} value={f.otp} onChange={set('otp')} />
            {pw('newPassword', 'New Password')}
          </>
        )}
        {mode === 'login' && (
          <button type="button" className="text-sm text-maroon underline" onClick={() => setMode('forgot')}>
            Forgot password?
          </button>
        )}
        <button className="btn w-full" disabled={busy}>
          {busy ? 'Please wait...' : mode === 'login' ? 'Login' : mode === 'register' ? 'Register' : otpSent ? 'Change Password' : 'Send OTP'}
        </button>
        <p className="text-sm text-center text-stone-600">
          {mode === 'login' ? (
            <>
              New here?{' '}
              <b className="cursor-pointer text-maroon hover:underline" onClick={() => setMode('register')}>
                Register now
              </b>
            </>
          ) : (
            <b
              className="cursor-pointer text-maroon hover:underline"
              onClick={() => {
                setMode('login');
                setOtpSent(false);
              }}
            >
              Back to Login
            </b>
          )}
        </p>
      </form>
    </div>
  );
}
