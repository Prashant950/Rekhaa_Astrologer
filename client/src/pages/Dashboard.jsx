import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import { ACHARYA_REKHAA } from '../data';
import { useAuth } from '../context/AuthContext';
import { emitLocalSync, useLiveEvents, useServices } from '../context/ServicesContext';
import { parseBookingNote } from '../utils/parseNote';
import Logo from '../components/Logo';
import ConfirmModal from '../components/ConfirmModal';
import Pagination, { paginateItems } from '../components/Pagination';
import useBodyScrollLock from '../hooks/useBodyScrollLock';

const STATUS_COLORS = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-300',
  Confirmed: 'bg-blue-100 text-blue-800 border-blue-300',
  Completed: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Cancelled: 'bg-red-100 text-red-800 border-red-300',
};

const EditIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const TrashIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
    <polyline points="3 6 5 6 21 6" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

const USER_TAB_PATHS = {
  list: '/user/dashboard',
  profile: '/user/dashboard/profile',
};

const MODES = ['In-Person / Kendra Visit', 'Home / Site Visit', 'Online Video Call'];

export default function Dashboard() {
  const { user, logout, updateUser } = useAuth();
  const { services, refreshServices } = useServices();
  const nav = useNavigate();
  const { pathname } = useLocation();

  const tab = pathname.startsWith('/user/dashboard/profile') ? 'profile' : 'list';
  const setTab = (k) => nav(USER_TAB_PATHS[k] || '/user/dashboard');

  const [statusFilter, setStatusFilter] = useState('All');
  const [appPage, setAppPage] = useState(1);
  const [inquiryPage, setInquiryPage] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [rows, setRows] = useState([]);
  const [inquiries, setInquiries] = useState([]);

  const [edApp, setEdApp] = useState(null);
  const [savingApp, setSavingApp] = useState(false);

  const [edInquiry, setEdInquiry] = useState(null);
  const [savingInquiry, setSavingInquiry] = useState(false);

  const [confirmState, setConfirmState] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  useBodyScrollLock(
    Boolean(edApp) || Boolean(edInquiry) || Boolean(confirmState) || sidebarOpen
  );

  useEffect(() => {
    setProfileForm({ name: user?.name || '', mobile: user?.mobile || '' });
  }, [user]);

  const load = useCallback(() => {
    api
      .get('/user/appointments')
      .then((r) => setRows(r.data))
      .catch(() => {});
    api
      .get('/user/inquiries')
      .then((r) => setInquiries(Array.isArray(r.data) ? r.data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [tab, load]);

  useLiveEvents({
    appointments_updated: load,
    users_updated: load,
    services_updated: () => {
      refreshServices();
      load();
    },
  });

  const openEditAppointment = (a) => {
    const info = parseBookingNote(a.note);
    setEdApp({
      _id: a._id,
      service: a.service?._id || services[0]?._id || '',
      serviceTitle: a.service?.title || 'Consultation',
      name: info.name || user?.name || '',
      mobile: info.mobile || user?.mobile || '',
      mode: MODES.includes(info.mode) ? info.mode : 'In-Person / Kendra Visit',
      date: a.date || '',
      details: info.details || '',
      question: info.question || '',
    });
  };

  const saveAppointment = async (e) => {
    e.preventDefault();
    if (edApp.name.trim().length < 2) return toast.error('Please enter your full name');
    const digits = edApp.mobile.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(digits)) return toast.error('Enter a valid 10-digit mobile number');
    if (!edApp.service) return toast.error('Please select a service');
    if (!edApp.date) return toast.error('Please pick a preferred date');

    const compiledNote = [
      `Name: ${edApp.name.trim()}`,
      `Mobile: ${digits}`,
      `Mode: ${edApp.mode}`,
      `Acharya: ${ACHARYA_REKHAA.name}`,
      edApp.details.trim() ? `Details: ${edApp.details.trim()}` : '',
      edApp.question.trim(),
    ]
      .filter(Boolean)
      .join(' | ');

    try {
      setSavingApp(true);
      await api.put('/user/appointments/' + edApp._id, {
        service: edApp.service,
        date: edApp.date,
        time: 'As Scheduled',
        note: compiledNote,
      });
      emitLocalSync('appointments_updated');
      toast.success('Appointment details updated!');
      setEdApp(null);
      load();
    } catch (er) {
      toast.error(er.response?.data?.message || 'Update failed');
    } finally {
      setSavingApp(false);
    }
  };

  const openEditInquiry = (c) => {
    setEdInquiry({
      id: c.id,
      name: c.name || '',
      email: c.email || '',
      phone: c.phone || '',
      service: c.service || '',
      subject: c.subject || '',
      message: c.message || '',
    });
  };

  const saveInquiry = async (e) => {
    e.preventDefault();
    if (edInquiry.name.trim().length < 2) return toast.error('Full name min 2 characters');
    const digits = edInquiry.phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(digits)) return toast.error('Enter a valid 10-digit mobile number');
    if (!edInquiry.service) return toast.error('Please select a service');
    if (edInquiry.subject.trim().length < 3) return toast.error('Subject min 3 characters');
    if (edInquiry.message.trim().length < 10) return toast.error('Message min 10 characters');

    try {
      setSavingInquiry(true);
      await api.put('/user/inquiries/' + edInquiry.id, {
        name: edInquiry.name.trim(),
        phone: digits,
        service: edInquiry.service,
        subject: edInquiry.subject.trim(),
        message: edInquiry.message.trim(),
      });
      emitLocalSync('users_updated');
      toast.success('Inquiry updated successfully!');
      setEdInquiry(null);
      load();
    } catch (er) {
      toast.error(er.response?.data?.message || 'Could not update inquiry');
    } finally {
      setSavingInquiry(false);
    }
  };

  const executeDelete = async () => {
    if (!confirmState) return;
    try {
      setDeleting(true);
      await api.delete(confirmState.url);
      emitLocalSync(confirmState.syncType || 'appointments_updated');
      toast.success(confirmState.doneMsg || 'Deleted successfully');
      setConfirmState(null);
      load();
    } catch (er) {
      toast.error(er.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    if (profileForm.name.trim().length < 3) {
      return toast.error('Full name must be at least 3 characters');
    }
    if (profileForm.mobile && !/^[6-9]\d{9}$/.test(profileForm.mobile)) {
      return toast.error('Enter a valid 10-digit Indian mobile number');
    }
    try {
      setSavingProfile(true);
      const res = await api.put('/user/me', {
        name: profileForm.name.trim(),
        mobile: profileForm.mobile.trim(),
      });
      updateUser(res.data.user);
      emitLocalSync('users_updated');
      toast.success('Profile updated successfully!');
    } catch (er) {
      toast.error(er.response?.data?.message || 'Could not update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const NAV_ITEMS = [
    ['list', 'My Appointments', '📅'],
    ['profile', 'My Profile', '👤'],
  ];

  const SidebarContent = () => (
    <div className="flex flex-col justify-between h-full bg-maroon text-white border-r-2 border-gold/60">
      <div>
        <div className="p-5 border-b border-gold/30 space-y-2.5">
          <Logo size="drawer" />
          <div className="bg-[#320207] border border-gold/40 rounded-xl p-3">
            <p className="text-xs text-gold font-bold uppercase tracking-wider">User Portal</p>
            <p className="text-sm font-bold text-white truncate mt-0.5">{user?.name}</p>
            <p className="text-[11px] text-amber-100/75 truncate">{user?.email}</p>
          </div>
        </div>

        <nav className="p-3.5 space-y-1.5">
          {NAV_ITEMS.map(([k, label, icon]) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setTab(k);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                tab === k
                  ? 'bg-gold text-maroon shadow-md'
                  : 'text-amber-100/90 hover:bg-white/10 hover:text-gold'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <span>{icon}</span>
                <span>{label}</span>
              </span>
              {k === 'list' && rows.length > 0 && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                    tab === k ? 'bg-maroon text-gold' : 'bg-gold text-maroon'
                  }`}
                >
                  {rows.length}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Bottom-left pinned Back to Site & Logout */}
      <div className="p-4 border-t border-gold/30 bg-[#320207] space-y-2.5">
        <Link
          to="/"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-gold/70 text-gold font-bold text-sm hover:bg-gold hover:text-maroon transition"
        >
          <span>← Back to Site</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            logout();
            nav('/');
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600/90 hover:bg-red-600 text-white font-bold text-sm transition shadow cursor-pointer"
        >
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-stone-100">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Slide Drawer (smooth left-to-right) */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!sidebarOpen}
      >
        <div
          className="absolute inset-0 bg-black/65 backdrop-blur-xs"
          onClick={() => setSidebarOpen(false)}
        />
        <aside
          className={`relative w-72 max-w-[85vw] h-full transform transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <SidebarContent />
        </aside>
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-amber-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-3 sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard menu"
              className="lg:hidden w-10 h-10 rounded-lg bg-maroon text-gold flex items-center justify-center font-bold text-xl shrink-0"
            >
              ☰
            </button>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-base sm:text-xl text-maroon truncate">
                {NAV_ITEMS.find(([k]) => k === tab)?.[1] || 'My Dashboard'}
              </h1>
              <p className="text-xs text-stone-500 hidden sm:block">
                Acharya Rekhaa • Personal Consultation Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-maroon">{user?.name}</p>
              <p className="text-[11px] text-stone-500">{user?.email}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-maroon text-gold font-bold flex items-center justify-center border border-gold">
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Mobile Quick Tab Pills */}
        <div className="lg:hidden bg-maroon px-3 py-2.5 flex items-center gap-2 overflow-x-auto border-b border-gold/40 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {NAV_ITEMS.map(([k, label, icon]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                tab === k
                  ? 'bg-gold text-maroon shadow'
                  : 'bg-[#320207] text-amber-100 border border-gold/30'
              }`}
            >
              <span>{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
          {tab === 'list' && (
            <>
              {/* Clean Welcome Banner (no Book/Profile buttons) */}
              <div className="rounded-2xl bg-gradient-to-r from-maroon via-[#6d0a15] to-maroon text-white p-5 sm:p-7 border-2 border-gold shadow-lg">
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-gold">
                  ✦ User Portal ✦
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold mt-1">
                  Namaste, {user?.name || 'Devotee'}
                </h2>
                <p className="text-xs sm:text-sm text-amber-100/85 mt-1">
                  View and update your scheduled Vedic sessions and contact inquiries anytime.
                </p>
              </div>

              {/* Clickable Responsive Stats Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
                {[
                  {
                    label: 'Total Bookings',
                    val: rows.length,
                    icon: '📅',
                    filter: 'All',
                    span: 'col-span-2 sm:col-span-1',
                  },
                  {
                    label: 'Confirmed',
                    val: rows.filter((a) => a.status === 'Confirmed').length,
                    icon: '✅',
                    filter: 'Confirmed',
                    span: '',
                  },
                  {
                    label: 'Pending',
                    val: rows.filter((a) => a.status === 'Pending').length,
                    icon: '⏳',
                    filter: 'Pending',
                    span: '',
                  },
                ].map(({ label, val, icon, filter, span }) => {
                  const active = statusFilter === filter;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setStatusFilter(filter);
                        setAppPage(1);
                      }}
                      className={`${span} group card overflow-hidden p-4 sm:p-5 text-left flex flex-col justify-between gap-2.5 cursor-pointer hover:-translate-y-1 hover:shadow-lg active:scale-[0.98] transition-all ${
                        active ? 'ring-2 ring-maroon bg-amber-50/70' : ''
                      }`}
                    >
                      <div className="w-full flex items-center justify-between gap-2">
                        <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-maroon/10 text-lg sm:text-xl flex items-center justify-center shrink-0">
                          {icon}
                        </span>
                        <span className="text-[11px] font-bold text-[#B4690E]">
                          {active ? 'Showing' : 'Filter →'}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-2xl sm:text-3xl font-display font-bold text-maroon leading-none">
                          {val}
                        </p>
                        <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-stone-500 mt-1.5">
                          {label}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Appointments List */}
              {(() => {
                const filteredRows = rows.filter(
                  (a) => statusFilter === 'All' || a.status === statusFilter
                );
                if (filteredRows.length === 0) {
                  return (
                    <div className="card p-8 sm:p-10 text-center space-y-3">
                      <p className="font-display font-bold text-xl text-maroon">
                        {rows.length === 0
                          ? 'No Appointments Booked Yet'
                          : `No ${statusFilter} Appointments`}
                      </p>
                      <p className="text-sm text-stone-600">
                        {rows.length === 0
                          ? 'You can schedule a session from the Appointment page on our website.'
                          : 'Tap Total Bookings above to view all appointments.'}
                      </p>
                      {rows.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setStatusFilter('All');
                            setAppPage(1);
                          }}
                          className="btn text-sm"
                        >
                          Show All Bookings
                        </button>
                      ) : (
                        <Link to="/appointment" className="btn text-sm inline-flex">
                          Go to Appointment Page
                        </Link>
                      )}
                    </div>
                  );
                }

                const paged = paginateItems(filteredRows, appPage, 10);
                return (
                  <div className="space-y-4">
                    {paged.slice.map((a) => {
                      const info = parseBookingNote(a.note);
                      return (
                        <div
                          key={a._id}
                          onClick={() => openEditAppointment(a)}
                          className="card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:shadow-lg hover:border-gold transition-all"
                        >
                          <div className="flex items-start gap-3.5 sm:gap-4 flex-1 min-w-0">
                            {a.service?.image && (
                              <img
                                src={a.service.image}
                                alt={a.service?.title}
                                className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-gold shrink-0"
                              />
                            )}
                            <div className="space-y-1.5 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-display font-bold text-base sm:text-lg text-maroon">
                                  {a.service?.title || 'Consultation'}
                                </h3>
                                <span
                                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                                    STATUS_COLORS[a.status] || STATUS_COLORS.Pending
                                  }`}
                                >
                                  {a.status}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs sm:text-sm text-stone-700">
                                {info.name && (
                                  <span>
                                    <b>Name:</b> {info.name}
                                  </span>
                                )}
                                {info.mobile && (
                                  <span>
                                    <b>Mobile:</b> {info.mobile}
                                  </span>
                                )}
                                <span>
                                  <b>Date:</b> {a.date}
                                </span>
                                {info.mode && (
                                  <span>
                                    <b>Mode:</b> {info.mode}
                                  </span>
                                )}
                              </div>
                              {(info.details || info.question) && (
                                <div className="text-xs text-stone-600 bg-orange-50/70 border border-amber-200 rounded-lg p-2.5 space-y-0.5">
                                  {info.details && (
                                    <p>
                                      <b className="text-maroon">Details:</b> {info.details}
                                    </p>
                                  )}
                                  {info.question && (
                                    <p>
                                      <b className="text-maroon">Question:</b> {info.question}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          <div
                            className="flex items-center gap-2 shrink-0 justify-end"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => openEditAppointment(a)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white text-xs font-bold transition cursor-pointer"
                            >
                              <EditIcon />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  url: '/user/appointments/' + a._id,
                                  title: 'Delete Appointment',
                                  message: `Are you sure you want to delete your "${a.service?.title || 'appointment'}" scheduled for ${a.date}?`,
                                  doneMsg: 'Appointment deleted',
                                  syncType: 'appointments_updated',
                                })
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white text-xs font-bold transition cursor-pointer"
                            >
                              <TrashIcon />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    <Pagination
                      page={paged.safePage}
                      totalItems={filteredRows.length}
                      pageSize={10}
                      onPageChange={setAppPage}
                    />
                  </div>
                );
              })()}

              {/* User's Contact Form Queries / Inquiries */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-xl text-maroon">
                    My Contact Queries &amp; Inquiries ({inquiries.length})
                  </h3>
                </div>

                {inquiries.length === 0 ? (
                  <div className="card p-6 text-center text-sm text-stone-500">
                    No contact form queries submitted under {user?.email}.
                  </div>
                ) : (
                  (() => {
                    const pagedInq = paginateItems(inquiries, inquiryPage, 10);
                    return (
                      <div className="space-y-3">
                        {pagedInq.slice.map((c) => (
                          <div
                            key={c.id}
                            onClick={() => openEditInquiry(c)}
                            className="card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:shadow-lg hover:border-gold transition-all"
                          >
                            <div className="space-y-1.5 flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold bg-amber-100 text-maroon px-2.5 py-0.5 rounded-full">
                                  {c.service}
                                </span>
                                <span className="text-xs text-stone-400">
                                  {new Date(c.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <h4 className="font-display font-bold text-base sm:text-lg text-maroon">
                                {c.subject}
                              </h4>
                              <p className="text-xs sm:text-sm text-stone-600">{c.message}</p>
                              <p className="text-xs text-stone-500">
                                <b>Name:</b> {c.name} • <b>Mobile:</b> {c.phone} • <b>Email:</b> {c.email}
                              </p>
                            </div>

                            <div
                              className="flex items-center gap-2 shrink-0 justify-end"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => openEditInquiry(c)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white text-xs font-bold transition cursor-pointer"
                              >
                                <EditIcon />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmState({
                                    url: '/user/inquiries/' + c.id,
                                    title: 'Delete Contact Query',
                                    message: `Delete your inquiry "${c.subject}" (${c.service})?`,
                                    doneMsg: 'Inquiry deleted',
                                    syncType: 'users_updated',
                                  })
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white text-xs font-bold transition cursor-pointer"
                              >
                                <TrashIcon />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        ))}

                        <Pagination
                          page={pagedInq.safePage}
                          totalItems={inquiries.length}
                          pageSize={10}
                          onPageChange={setInquiryPage}
                        />
                      </div>
                    );
                  })()
                )}
              </div>
            </>
          )}

          {tab === 'profile' && (
            <div className="max-w-xl">
              <form onSubmit={saveProfile} className="card p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-4 pb-4 border-b border-amber-100">
                  <div className="w-14 h-14 rounded-full bg-maroon text-gold font-display font-bold text-2xl flex items-center justify-center border-2 border-gold shrink-0">
                    {(user?.name || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-xl text-maroon">My Profile Details</h2>
                    <p className="text-xs text-stone-500">
                      Account Role: <b className="uppercase text-maroon">{user?.role}</b>
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    className="inp"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                    Email Address
                  </label>
                  <input
                    disabled
                    className="inp bg-stone-100 text-stone-500 cursor-not-allowed"
                    value={user?.email || ''}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                    Mobile Number (10 Digits)
                  </label>
                  <input
                    maxLength={10}
                    inputMode="numeric"
                    className="inp"
                    placeholder="9876543210"
                    value={profileForm.mobile}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                      })
                    }
                  />
                </div>

                <button className="btn w-full sm:w-auto px-8" disabled={savingProfile}>
                  {savingProfile ? 'Saving Changes...' : 'Save Profile'}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Full Appointment Edit Modal (All Appointment Form Fields) */}
      {edApp && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4"
          onClick={() => setEdApp(null)}
        >
          <form
            onSubmit={saveAppointment}
            onClick={(e) => e.stopPropagation()}
            className="card p-5 sm:p-7 w-full max-w-xl max-h-[90vh] overflow-y-auto space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setEdApp(null)}
              aria-label="Close modal"
              className="absolute right-3 top-3 w-8 h-8 rounded-full bg-stone-100 hover:bg-maroon hover:text-gold font-bold flex items-center justify-center"
            >
              ×
            </button>

            <div className="border-b border-amber-100 pb-3 pr-8">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#B4690E]">
                Update Booking Details
              </span>
              <h3 className="font-display font-bold text-xl text-maroon">
                Edit Appointment
              </h3>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">Full Name *</label>
                <input
                  required
                  className="inp"
                  value={edApp.name}
                  onChange={(e) => setEdApp({ ...edApp, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">
                  Mobile Number (10 Digits) *
                </label>
                <input
                  required
                  maxLength={10}
                  inputMode="numeric"
                  className="inp"
                  value={edApp.mobile}
                  onChange={(e) =>
                    setEdApp({ ...edApp, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })
                  }
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">Select Service *</label>
                <select
                  className="inp"
                  value={edApp.service}
                  onChange={(e) => setEdApp({ ...edApp, service: e.target.value })}
                >
                  {services.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">Preferred Date *</label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  className="inp"
                  value={edApp.date}
                  onChange={(e) => setEdApp({ ...edApp, date: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-maroon mb-1.5">
                Consultation Mode *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setEdApp({ ...edApp, mode: m })}
                    className={`px-3 py-2 rounded-xl border-2 text-xs font-semibold transition ${
                      edApp.mode === m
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
              <label className="block text-xs font-bold uppercase text-maroon mb-1">
                Birth Details (DOB / Place) or Home/Office Address
              </label>
              <input
                type="text"
                className="inp"
                placeholder="e.g., 14 Aug 1995, Lucknow OR Property Address"
                value={edApp.details}
                onChange={(e) => setEdApp({ ...edApp, details: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-maroon mb-1">
                Your Question or Intention
              </label>
              <textarea
                rows={3}
                maxLength={800}
                className="inp"
                value={edApp.question}
                onChange={(e) => setEdApp({ ...edApp, question: e.target.value })}
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button className="btn flex-1" disabled={savingApp}>
                {savingApp ? 'Updating...' : 'Update Appointment'}
              </button>
              <button type="button" className="btn-outline" onClick={() => setEdApp(null)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Full Contact Inquiry Edit Modal (All Contact Form Fields) */}
      {edInquiry && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4"
          onClick={() => setEdInquiry(null)}
        >
          <form
            onSubmit={saveInquiry}
            onClick={(e) => e.stopPropagation()}
            className="card p-5 sm:p-7 w-full max-w-xl max-h-[90vh] overflow-y-auto space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setEdInquiry(null)}
              aria-label="Close inquiry modal"
              className="absolute right-3 top-3 w-8 h-8 rounded-full bg-stone-100 hover:bg-maroon hover:text-gold font-bold flex items-center justify-center"
            >
              ×
            </button>

            <div className="border-b border-amber-100 pb-3 pr-8">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#B4690E]">
                Update Contact Query
              </span>
              <h3 className="font-display font-bold text-xl text-maroon">
                Edit Your Inquiry Details
              </h3>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">Full Name *</label>
                <input
                  required
                  className="inp"
                  value={edInquiry.name}
                  onChange={(e) => setEdInquiry({ ...edInquiry, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">Email Address</label>
                <input
                  disabled
                  className="inp bg-stone-100 text-stone-500 cursor-not-allowed"
                  value={edInquiry.email}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">
                  Mobile Number (10 Digits) *
                </label>
                <input
                  required
                  maxLength={10}
                  inputMode="numeric"
                  className="inp"
                  value={edInquiry.phone}
                  onChange={(e) =>
                    setEdInquiry({
                      ...edInquiry,
                      phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">Select Service *</label>
                <select
                  required
                  className="inp"
                  value={edInquiry.service}
                  onChange={(e) => setEdInquiry({ ...edInquiry, service: e.target.value })}
                >
                  {services.map((s) => (
                    <option key={s._id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                  <option value="Sacred Shop Product Inquiry">Sacred Shop Product Inquiry</option>
                  <option value="General Inquiry">General Inquiry</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-maroon mb-1">Subject *</label>
              <input
                required
                className="inp"
                value={edInquiry.subject}
                onChange={(e) => setEdInquiry({ ...edInquiry, subject: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-maroon mb-1">Your Message *</label>
              <textarea
                required
                rows={4}
                maxLength={1000}
                className="inp"
                value={edInquiry.message}
                onChange={(e) => setEdInquiry({ ...edInquiry, message: e.target.value })}
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button className="btn flex-1" disabled={savingInquiry}>
                {savingInquiry ? 'Updating...' : 'Update Inquiry'}
              </button>
              <button type="button" className="btn-outline" onClick={() => setEdInquiry(null)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Centered Confirmation Popup for Deletes */}
      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title}
        message={confirmState?.message}
        busy={deleting}
        onConfirm={executeDelete}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
