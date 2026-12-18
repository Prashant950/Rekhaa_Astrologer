import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { emitLocalSync, useLiveEvents, useServices } from '../context/ServicesContext';
import { parseBookingNote } from '../utils/parseNote';
import Logo from '../components/Logo';
import ConfirmModal from '../components/ConfirmModal';
import Pagination, { paginateItems } from '../components/Pagination';
import useBodyScrollLock from '../hooks/useBodyScrollLock';

const CATEGORIES = [
  'Astrology',
  'Vastu',
  'Palmistry',
  'Numerology',
  'Healing',
  'Counseling',
  'Pooja',
  'Remedies',
];

const MODE_OPTIONS = ['In-Person', 'Video Call'];

const PRESET_BENEFITS = [
  'Complete 12-house birth chart & Nakshatra analysis',
  'Clear career, business, and life-transition roadmap',
  'Manglik, Kaal Sarp, and Sade Sati evaluation',
  'Personalized gemstone, mantra, and charity guidance',
  '16-zone & entrance energy flow evaluation',
  '100% non-demolition remedies using colors, metals & placement',
  'Life, Heart, Head, Fate & Sun line interpretation',
  'Moolank, Bhagyank & Lo Shu Grid missing-number analysis',
  'Deep stress relief, emotional release, and restful sleep',
  'Balances all 7 chakras from Root to Crown',
  'Practical communication & conflict-resolution guidance',
];

const PRESET_INCLUDED = [
  '1-on-1 Consultation with Acharya Rekhaa',
  'Detailed Kundli & Dasha Overview',
  'Personalized Remedy Plan',
  'Directional Floor Plan Grid Audit',
  'Non-Structural Correction Plan',
  'Left & Right Palm Comparative Study',
  'Complete Numerology & Lo Shu Chart',
  '7-Chakra Aura Scan & Cleansing',
  'Private 1-on-1 or Couple Session',
  'Follow-up Guidance',
];

const EMPTY_SVC = {
  title: '',
  category: 'Astrology',
  modes: ['In-Person', 'Video Call'],
  description: '',
  fullDetails: '',
  benefits: [],
  included: [],
  image: '',
  imageName: '',
  popular: false,
};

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

function ServiceFormFields({ form, setForm, fileInputRef }) {
  const [customBenefit, setCustomBenefit] = useState('');
  const [customIncluded, setCustomIncluded] = useState('');

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isValidImg =
      file.type.startsWith('image/') ||
      /\.(png|jpe?g|webp|gif|bmp|avif|svg)$/i.test(file.name);
    if (!isValidImg) {
      toast.error('Please select a valid image file (PNG, JPG, WEBP)');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error('Image size should be under 4 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return toast.error('Could not read the selected image');
      setForm((prev) => ({ ...prev, image: dataUrl, imageName: file.name }));
    };
    reader.onerror = () => toast.error('Failed to load image preview');
    reader.readAsDataURL(file);
  };

  const toggleItem = (field, item) => {
    setForm((prev) => {
      const list = prev[field] || [];
      const exists = list.includes(item);
      return {
        ...prev,
        [field]: exists ? list.filter((x) => x !== item) : [...list, item],
      };
    });
  };

  const addCustom = (field, value, clearFn) => {
    const clean = value.trim();
    if (!clean) return;
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(clean) ? prev[field] : [...prev[field], clean],
    }));
    clearFn('');
  };

  return (
    <div className="space-y-5">
      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1">
            Service Title *
          </label>
          <input
            required
            className="inp"
            placeholder="e.g., Vedic Astrologer"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1">
            Category *
          </label>
          <select
            className="inp"
            value={form.category}
            onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
            Consultation Mode *
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {MODE_OPTIONS.map((m) => {
              const checked = (form.modes || []).includes(m);
              return (
                <label
                  key={m}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border-2 text-sm font-semibold cursor-pointer transition ${
                    checked
                      ? 'bg-amber-50 border-maroon text-maroon'
                      : 'bg-white border-stone-200 text-stone-600 hover:border-gold'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem('modes', m)}
                    className="w-4 h-4 accent-maroon cursor-pointer"
                  />
                  <span>{m}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1">
            Short Description (Card Summary) *
          </label>
          <textarea
            required
            rows={3}
            className="inp"
            placeholder="Brief 1-2 line summary displayed on the service card..."
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1">
            Full Details (Details Modal Content) *
          </label>
          <textarea
            rows={3}
            className="inp"
            placeholder="Complete explanation shown in 'About This Consultation & Guidance'..."
            value={form.fullDetails}
            onChange={(e) => setForm((prev) => ({ ...prev, fullDetails: e.target.value }))}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Key Spiritual Benefits Checkboxes */}
        <div className="bg-orange-50/50 border border-amber-200 rounded-xl p-4 space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-maroon">
            Key Spiritual Benefits ({(form.benefits || []).length} selected)
          </label>
          <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
            {[...new Set([...PRESET_BENEFITS, ...(form.benefits || [])])].map((item) => {
              const checked = (form.benefits || []).includes(item);
              return (
                <label
                  key={item}
                  className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs sm:text-sm cursor-pointer transition ${
                    checked
                      ? 'bg-white border-maroon/60 text-maroon font-semibold shadow-2xs'
                      : 'bg-white/60 border-amber-100 text-stone-700 hover:border-gold'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem('benefits', item)}
                    className="w-4 h-4 mt-0.5 accent-maroon cursor-pointer shrink-0"
                  />
                  <span>{item}</span>
                </label>
              );
            })}
          </div>
          <div className="flex gap-2 pt-1">
            <input
              type="text"
              className="inp !py-1.5 text-xs"
              placeholder="Add custom benefit..."
              value={customBenefit}
              onChange={(e) => setCustomBenefit(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustom('benefits', customBenefit, setCustomBenefit);
                }
              }}
            />
            <button
              type="button"
              onClick={() => addCustom('benefits', customBenefit, setCustomBenefit)}
              className="px-3 py-1.5 rounded-lg bg-maroon text-gold text-xs font-bold hover:bg-[#320207] transition shrink-0 cursor-pointer"
            >
              + Add
            </button>
          </div>
        </div>

        {/* What Is Included Checkboxes */}
        <div className="bg-orange-50/50 border border-amber-200 rounded-xl p-4 space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-maroon">
            What Is Included ({(form.included || []).length} selected)
          </label>
          <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
            {[...new Set([...PRESET_INCLUDED, ...(form.included || [])])].map((item) => {
              const checked = (form.included || []).includes(item);
              return (
                <label
                  key={item}
                  className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs sm:text-sm cursor-pointer transition ${
                    checked
                      ? 'bg-white border-maroon/60 text-maroon font-semibold shadow-2xs'
                      : 'bg-white/60 border-amber-100 text-stone-700 hover:border-gold'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem('included', item)}
                    className="w-4 h-4 mt-0.5 accent-maroon cursor-pointer shrink-0"
                  />
                  <span>{item}</span>
                </label>
              );
            })}
          </div>
          <div className="flex gap-2 pt-1">
            <input
              type="text"
              className="inp !py-1.5 text-xs"
              placeholder="Add custom included item..."
              value={customIncluded}
              onChange={(e) => setCustomIncluded(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustom('included', customIncluded, setCustomIncluded);
                }
              }}
            />
            <button
              type="button"
              onClick={() => addCustom('included', customIncluded, setCustomIncluded)}
              className="px-3 py-1.5 rounded-lg bg-maroon text-gold text-xs font-bold hover:bg-[#320207] transition shrink-0 cursor-pointer"
            >
              + Add
            </button>
          </div>
        </div>
      </div>

      {/* Image Attach (Device Upload Only -> Saved to Cloudinary) + Full Image Live Preview */}
      <div className="grid md:grid-cols-12 gap-5 items-center bg-amber-50/50 border border-amber-200 rounded-xl p-4 sm:p-5">
        <div className="md:col-span-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-2">
              Attach Service Image (Uploads to Cloudinary) *
            </label>
            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gold rounded-xl bg-white p-5 text-center cursor-pointer hover:border-maroon hover:bg-amber-50/60 transition">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-maroon text-gold text-xs font-bold shadow-xs">
                <span>📁</span>
                <span>{form.image ? 'Change Image' : 'Choose Image File'}</span>
              </span>
              <span className="text-xs text-stone-600 font-medium truncate max-w-full">
                {form.imageName
                  ? `Selected: ${form.imageName}`
                  : form.image
                  ? 'Image attached — click to replace'
                  : 'Supports JPG, PNG, WEBP (Max 4 MB)'}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.webp,.png,.jpg,.jpeg"
                onChange={handleImageFile}
                className="sr-only cursor-pointer"
              />
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-semibold text-maroon cursor-pointer">
            <input
              type="checkbox"
              checked={form.popular}
              onChange={(e) => setForm((prev) => ({ ...prev, popular: e.target.checked }))}
              className="w-4 h-4 accent-maroon cursor-pointer"
            />
            <span>Mark as &ldquo;Most Requested&rdquo;</span>
          </label>
        </div>

        <div className="md:col-span-6">
          <p className="text-xs font-bold uppercase tracking-wider text-maroon mb-2">
            Live Image Preview (Full Image)
          </p>
          <div className="relative h-52 w-full rounded-xl border-2 border-dashed border-gold bg-white overflow-hidden flex items-center justify-center p-2">
            {form.image ? (
              <>
                <img
                  src={form.image}
                  alt="Service Preview"
                  className="max-h-full max-w-full w-auto h-auto object-contain rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => {
                    setForm((prev) => ({ ...prev, image: '', imageName: '' }));
                    if (fileInputRef?.current) fileInputRef.current.value = '';
                  }}
                  className="absolute top-2 right-2 bg-black/75 text-white text-xs font-semibold px-2.5 py-1 rounded-lg hover:bg-red-600 transition cursor-pointer"
                >
                  Remove
                </button>
              </>
            ) : (
              <span className="text-xs text-stone-400 text-center px-4">
                Attach an image on the left to preview the full image here
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function UserActivityColumns({ userApps, userContacts }) {
  const [uAppPage, setUAppPage] = useState(1);
  const [uContactPage, setUContactPage] = useState(1);

  const pagedUserApps = paginateItems(userApps, uAppPage, 10);
  const pagedUserContacts = paginateItems(userContacts, uContactPage, 10);

  return (
    <div className="p-5 grid lg:grid-cols-2 gap-4">
      <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-3 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-maroon">
              Booked Appointments ({userApps.length})
            </p>
          </div>
          {userApps.length === 0 ? (
            <p className="text-xs text-stone-500 py-2">No service appointments booked yet.</p>
          ) : (
            <div className="space-y-2.5">
              {pagedUserApps.slice.map((a) => {
                const info = parseBookingNote(a.note);
                return (
                  <div
                    key={a._id}
                    className="bg-white rounded-xl p-3.5 border border-amber-100 shadow-2xs space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display font-bold text-sm text-maroon">
                        {a.service?.title || 'Consultation'}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                          STATUS_COLORS[a.status] || STATUS_COLORS.Pending
                        }`}
                      >
                        {a.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-stone-600">
                      <div>
                        <span className="text-stone-400">Date:</span>{' '}
                        <b className="text-stone-800">{a.date}</b>
                      </div>
                      {info.mode && (
                        <div>
                          <span className="text-stone-400">Mode:</span>{' '}
                          <b className="text-stone-800">{info.mode}</b>
                        </div>
                      )}
                      {info.details && (
                        <div className="col-span-2">
                          <span className="text-stone-400">Location / Birth:</span>{' '}
                          <span className="text-stone-800">{info.details}</span>
                        </div>
                      )}
                    </div>

                    {info.question && (
                      <p className="text-xs text-stone-600 bg-stone-50 rounded-lg px-2.5 py-1.5 border border-stone-100">
                        <b className="text-maroon">Note:</b> {info.question}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <Pagination
          compact
          hideIfSingle
          page={pagedUserApps.safePage}
          totalItems={userApps.length}
          pageSize={10}
          onPageChange={setUAppPage}
        />
      </div>

      <div className="rounded-xl border border-amber-200 bg-orange-50/40 p-4 space-y-3 flex flex-col justify-between">
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-maroon">
            Contact Inquiries ({userContacts.length})
          </p>
          {userContacts.length === 0 ? (
            <p className="text-xs text-stone-500 py-2">No contact form inquiries linked.</p>
          ) : (
            <div className="space-y-2.5">
              {pagedUserContacts.slice.map((c) => (
                <div
                  key={c.id}
                  className="bg-white rounded-xl p-3.5 border border-amber-100 shadow-2xs space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold bg-amber-100 text-maroon px-2.5 py-0.5 rounded-full">
                      {c.service}
                    </span>
                    <span className="text-[11px] text-stone-400">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-stone-800">{c.subject}</p>
                  <p className="text-xs text-stone-600 leading-relaxed">{c.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        <Pagination
          compact
          hideIfSingle
          page={pagedUserContacts.safePage}
          totalItems={userContacts.length}
          pageSize={10}
          onPageChange={setUContactPage}
        />
      </div>
    </div>
  );
}

const ADMIN_TAB_PATHS = {
  dash: '/admin',
  svc: '/admin/services',
  users: '/admin/users',
  apps: '/admin/appointments',
};

export default function Admin() {
  const { user, logout } = useAuth();
  const { refreshServices } = useServices();
  const nav = useNavigate();
  const { pathname } = useLocation();

  const tab =
    pathname.startsWith('/admin/services')
      ? 'svc'
      : pathname.startsWith('/admin/users')
      ? 'users'
      : pathname.startsWith('/admin/appointments')
      ? 'apps'
      : 'dash';

  const setTab = (k) => nav(ADMIN_TAB_PATHS[k] || '/admin');

  const addFileRef = useRef(null);
  const editFileRef = useRef(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [st, setSt] = useState(null);
  const [users, setUsers] = useState([]);
  const [apps, setApps] = useState([]);
  const [svcs, setSvcs] = useState([]);
  const [contacts, setContacts] = useState([]);

  const [addForm, setAddForm] = useState(EMPTY_SVC);
  const [savingAdd, setSavingAdd] = useState(false);

  const [editSvcModal, setEditSvcModal] = useState(null);
  const [savingEditSvc, setSavingEditSvc] = useState(false);

  const [userSearch, setUserSearch] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [inquiryPage, setInquiryPage] = useState(1);
  const [appFilter, setAppFilter] = useState('All');
  const [appSearch, setAppSearch] = useState('');
  const [appPage, setAppPage] = useState(1);

  const [editingUser, setEditingUser] = useState(null);
  const [savingUser, setSavingUser] = useState(false);

  const [editingApp, setEditingApp] = useState(null);
  const [savingApp, setSavingApp] = useState(false);

  const [confirmState, setConfirmState] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useBodyScrollLock(
    Boolean(editingUser) || Boolean(editSvcModal) || Boolean(editingApp) || sidebarOpen
  );

  const load = useCallback(async () => {
    try {
      const [rSt, rUsers, rApps, rSvcs, rContacts] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/appointments'),
        api.get('/user/services'),
        api.get('/admin/contacts').catch(() => ({ data: [] })),
      ]);
      setSt(rSt.data);
      setUsers(rUsers.data);
      setApps(rApps.data);
      setSvcs(rSvcs.data);
      setContacts(Array.isArray(rContacts.data) ? rContacts.data : []);
    } catch (er) {
      toast.error(er.response?.data?.message || 'Failed to load admin data');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useLiveEvents({
    services_updated: () => load(),
    appointments_updated: () => load(),
    users_updated: () => load(),
  });

  const buildPayload = (f) => ({
    title: f.title.trim(),
    category: f.category,
    mode: (f.modes || []).join(' / '),
    description: f.description.trim(),
    fullDetails: f.fullDetails.trim() || f.description.trim(),
    benefits: f.benefits || [],
    included: f.included || [],
    image: f.image.trim(),
    popular: Boolean(f.popular),
    price: 0,
  });

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!addForm.title.trim()) return toast.error('Service title is required');
    if ((addForm.modes || []).length === 0) return toast.error('Select at least one Consultation Mode');
    if (!addForm.description.trim()) return toast.error('Short description is required');
    if (!addForm.image.trim()) return toast.error('Please attach a service image');

    try {
      setSavingAdd(true);
      await api.post('/admin/services', buildPayload(addForm));
      toast.success('Service saved to DB & Cloudinary! Live on website.');
      setAddForm(EMPTY_SVC);
      if (addFileRef.current) addFileRef.current.value = '';
      await Promise.all([load(), refreshServices()]);
      emitLocalSync('services_updated');
    } catch (er) {
      toast.error(er.response?.data?.message || 'Failed to save service');
    } finally {
      setSavingAdd(false);
    }
  };

  const openEditServiceModal = (s) => {
    const parsedModes = String(s.mode || '')
      .split('/')
      .map((x) => x.trim())
      .filter((x) => MODE_OPTIONS.includes(x));
    setEditSvcModal({
      _id: s._id,
      title: s.title || '',
      category: s.category || 'Astrology',
      modes: parsedModes.length > 0 ? parsedModes : ['In-Person', 'Video Call'],
      description: s.description || '',
      fullDetails: s.fullDetails || '',
      benefits: Array.isArray(s.benefits) ? s.benefits : [],
      included: Array.isArray(s.included) ? s.included : [],
      image: s.image || '',
      imageName: '',
      popular: Boolean(s.popular),
    });
  };

  const handleSaveEditService = async (e) => {
    e.preventDefault();
    if (!editSvcModal.title.trim()) return toast.error('Service title is required');
    if ((editSvcModal.modes || []).length === 0) return toast.error('Select at least one Consultation Mode');
    if (!editSvcModal.description.trim()) return toast.error('Short description is required');
    if (!editSvcModal.image.trim()) return toast.error('Please attach a service image');

    try {
      setSavingEditSvc(true);
      await api.put('/admin/services/' + editSvcModal._id, buildPayload(editSvcModal));
      toast.success('Service updated & synced live!');
      setEditSvcModal(null);
      if (editFileRef.current) editFileRef.current.value = '';
      await Promise.all([load(), refreshServices()]);
      emitLocalSync('services_updated');
    } catch (er) {
      toast.error(er.response?.data?.message || 'Failed to update service');
    } finally {
      setSavingEditSvc(false);
    }
  };

  const saveUserEdit = async (e) => {
    e.preventDefault();
    if (!editingUser.name || editingUser.name.trim().length < 2) {
      return toast.error('Enter a valid name');
    }
    if (editingUser.mobile && !/^[6-9]\d{9}$/.test(editingUser.mobile.replace(/\D/g, ''))) {
      return toast.error('Enter a valid 10-digit mobile number');
    }
    try {
      setSavingUser(true);
      await api.put('/admin/users/' + editingUser._id, {
        name: editingUser.name.trim(),
        email: editingUser.email.trim(),
        mobile: editingUser.mobile.replace(/\D/g, ''),
      });
      toast.success('User details updated!');
      setEditingUser(null);
      emitLocalSync('users_updated');
      emitLocalSync('appointments_updated');
      await load();
    } catch (er) {
      toast.error(er.response?.data?.message || 'Failed to update user');
    } finally {
      setSavingUser(false);
    }
  };

  const saveAppointmentEdit = async (e) => {
    e.preventDefault();
    if (!editingApp.date) return toast.error('Please select a date');
    try {
      setSavingApp(true);
      await api.put('/admin/appointments/' + editingApp._id, {
        date: editingApp.date,
        status: editingApp.status,
        note: editingApp.note,
      });
      toast.success('Appointment updated!');
      setEditingApp(null);
      emitLocalSync('appointments_updated');
      await load();
    } catch (er) {
      toast.error(er.response?.data?.message || 'Failed to update appointment');
    } finally {
      setSavingApp(false);
    }
  };

  const executeDelete = async () => {
    if (!confirmState) return;
    try {
      setDeleting(true);
      await api.delete(confirmState.url);
      toast.success(confirmState.doneMsg || 'Deleted successfully');
      const syncType = confirmState.syncType;
      setConfirmState(null);
      await load();
      if (syncType === 'services_updated') {
        await refreshServices();
      }
      if (syncType) emitLocalSync(syncType);
    } catch (er) {
      toast.error(er.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const NAV_ITEMS = [
    ['dash', 'Dashboard', '📊'],
    ['svc', 'Services', '🛕'],
    ['users', 'Users', '👥'],
    ['apps', 'Appointments', '📅'],
  ];

  const filteredUsers = users.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    const userApps = apps.filter((a) => a.user?._id === u._id);
    return (
      (u.name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.mobile || '').toLowerCase().includes(q) ||
      userApps.some((a) => (a.service?.title || '').toLowerCase().includes(q))
    );
  });

  const filteredApps = apps
    .filter((a) => appFilter === 'All' || a.status === appFilter)
    .filter((a) => {
      if (!appSearch.trim()) return true;
      const q = appSearch.toLowerCase();
      return (
        (a.user?.name || '').toLowerCase().includes(q) ||
        (a.user?.email || '').toLowerCase().includes(q) ||
        (a.user?.mobile || '').toLowerCase().includes(q) ||
        (a.service?.title || '').toLowerCase().includes(q) ||
        (a.note || '').toLowerCase().includes(q)
      );
    });

  const SidebarContent = () => (
    <div className="flex flex-col justify-between h-full bg-maroon text-white border-r-2 border-gold/60">
      <div>
        <div className="p-5 border-b border-gold/30 flex flex-col items-start gap-2">
          <Logo size="drawer" />
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest bg-gold text-maroon px-2.5 py-0.5 rounded-full">
            ✦ Admin Control Panel
          </span>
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
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                tab === k
                  ? 'bg-gold text-maroon shadow-md'
                  : 'text-amber-100/90 hover:bg-white/10 hover:text-gold'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <span>{icon}</span>
                <span>{label}</span>
              </span>
              {k === 'apps' && st?.pending > 0 && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                    tab === k ? 'bg-maroon text-gold' : 'bg-gold text-maroon'
                  }`}
                >
                  {st.pending}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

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
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600/90 hover:bg-red-600 text-white font-bold text-sm transition shadow"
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
              aria-label="Open admin menu"
              className="lg:hidden w-10 h-10 rounded-lg bg-maroon text-gold flex items-center justify-center font-bold text-xl shrink-0"
            >
              ☰
            </button>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-base sm:text-xl text-maroon truncate">
                {NAV_ITEMS.find(([k]) => k === tab)?.[1] || 'Dashboard'}
              </h1>
              <p className="text-xs text-stone-500 hidden sm:block">
                Acharya Rekhaa Kendra • Live Cloudinary &amp; MongoDB Sync
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-maroon">{user?.name || 'Admin'}</p>
              <p className="text-[11px] text-stone-500">{user?.email}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-maroon text-gold font-bold flex items-center justify-center border border-gold">
              {(user?.name || 'A').charAt(0).toUpperCase()}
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
          {/* 1. DASHBOARD OVERVIEW TAB */}
          {tab === 'dash' && (
            <>
              <div className="rounded-2xl bg-gradient-to-r from-maroon via-[#6d0a15] to-maroon text-white p-5 sm:p-8 border-2 border-gold shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-gold">
                    ✦ Admin Overview ✦
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold mt-1">
                    Welcome, {user?.name || 'Admin'}
                  </h2>
                  <p className="text-xs sm:text-sm text-amber-100/85 mt-1 leading-relaxed">
                    Manage your sacred consultation services, registered users, and scheduled appointments with instant live sync.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <button type="button" onClick={() => setTab('svc')} className="btn text-xs sm:text-sm !px-4 !py-2">
                    + Manage Services
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('apps')}
                    className="btn-outline !text-gold !border-gold hover:!bg-gold hover:!text-maroon text-xs sm:text-sm !px-4 !py-2"
                  >
                    View Appointments
                  </button>
                </div>
              </div>

              {/* Clickable Responsive KPI Cards (Zero Overflow on Mobile) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {[
                  {
                    label: 'Total Users',
                    val: st?.users ?? users.length,
                    icon: '👥',
                    bg: 'from-amber-50 to-white',
                    onClick: () => setTab('users'),
                  },
                  {
                    label: 'Total Appointments',
                    val: st?.appointments ?? apps.length,
                    icon: '📅',
                    bg: 'from-orange-50 to-white',
                    onClick: () => {
                      setAppFilter('All');
                      setTab('apps');
                    },
                  },
                  {
                    label: 'Active Services',
                    val: st?.services ?? svcs.length,
                    icon: '🛕',
                    bg: 'from-yellow-50 to-white',
                    onClick: () => setTab('svc'),
                  },
                  {
                    label: 'Pending Bookings',
                    val: st?.pending ?? apps.filter((a) => a.status === 'Pending').length,
                    icon: '⏳',
                    bg: 'from-red-50 to-white',
                    onClick: () => {
                      setAppFilter('Pending');
                      setTab('apps');
                    },
                  },
                ].map(({ label, val, icon, bg, onClick }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={onClick}
                    className={`group card overflow-hidden bg-gradient-to-br ${bg} p-4 sm:p-5 text-left flex flex-col justify-between gap-3 cursor-pointer hover:-translate-y-1 hover:shadow-lg hover:border-gold active:scale-[0.98] transition-all`}
                  >
                    <div className="w-full flex items-center justify-between gap-2">
                      <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-maroon/10 text-xl sm:text-2xl flex items-center justify-center shrink-0">
                        {icon}
                      </span>
                      <span className="text-[11px] font-bold text-[#B4690E] group-hover:translate-x-0.5 transition-transform">
                        View →
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-2xl sm:text-4xl font-display font-bold text-maroon leading-none">
                        {val}
                      </p>
                      <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-stone-500 mt-1.5 leading-snug break-words">
                        {label}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="card overflow-hidden">
                  <div className="bg-maroon text-white px-5 py-3.5 flex items-center justify-between">
                    <h3 className="font-display font-bold text-gold">Recent Appointments</h3>
                    <button
                      type="button"
                      onClick={() => setTab('apps')}
                      className="text-xs text-amber-200 hover:text-gold underline cursor-pointer"
                    >
                      View All
                    </button>
                  </div>
                  <div className="divide-y divide-stone-100">
                    {(st?.recentAppointments || []).length === 0 ? (
                      <p className="p-6 text-sm text-stone-500 text-center">No appointments yet.</p>
                    ) : (
                      st.recentAppointments.map((a) => (
                        <button
                          key={a._id}
                          type="button"
                          onClick={() =>
                            setEditingApp({
                              _id: a._id,
                              title: a.service?.title || 'Appointment',
                              userName: a.user?.name || 'User',
                              date: a.date || '',
                              status: a.status || 'Pending',
                              note: a.note || '',
                            })
                          }
                          className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-amber-50/70 transition cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-maroon text-sm truncate">
                              {a.user?.name || 'User'} •{' '}
                              <span className="text-[#B4690E]">{a.service?.title || 'Service'}</span>
                            </p>
                            <p className="text-xs text-stone-500 truncate">
                              {a.user?.email} {a.user?.mobile ? `• ${a.user.mobile}` : ''}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs font-semibold text-stone-700">{a.date}</p>
                            <span
                              className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                STATUS_COLORS[a.status] || STATUS_COLORS.Pending
                              }`}
                            >
                              {a.status}
                            </span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>

                <div className="card overflow-hidden">
                  <div className="bg-maroon text-white px-5 py-3.5 flex items-center justify-between">
                    <h3 className="font-display font-bold text-gold">Recent Users &amp; Inquiries</h3>
                    <button
                      type="button"
                      onClick={() => setTab('users')}
                      className="text-xs text-amber-200 hover:text-gold underline cursor-pointer"
                    >
                      View All
                    </button>
                  </div>
                  <div className="divide-y divide-stone-100">
                    {(st?.recentUsers || []).length === 0 ? (
                      <p className="p-6 text-sm text-stone-500 text-center">No registered users yet.</p>
                    ) : (
                      st.recentUsers.map((u) => (
                        <button
                          key={u._id}
                          type="button"
                          onClick={() =>
                            setEditingUser({
                              _id: u._id,
                              name: u.name || '',
                              email: u.email || '',
                              mobile: u.mobile || '',
                            })
                          }
                          className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-amber-50/70 transition cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-amber-100 text-maroon font-bold flex items-center justify-center shrink-0">
                              {(u.name || 'U').charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-maroon text-sm truncate">{u.name}</p>
                              <p className="text-xs text-stone-500 truncate">{u.email}</p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-stone-600 shrink-0">
                            {u.mobile || 'No mobile'}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 2. SERVICES MANAGEMENT TAB */}
          {tab === 'svc' && (
            <>
              <form onSubmit={handleAddService} className="card p-5 sm:p-7 space-y-5">
                <div className="border-b border-amber-100 pb-3">
                  <h2 className="font-display font-bold text-xl text-maroon">
                    Add New Service
                  </h2>
                  <p className="text-xs text-stone-500">
                    Saves to MongoDB &amp; Cloudinary and updates your live website immediately without refreshing.
                  </p>
                </div>

                <ServiceFormFields
                  form={addForm}
                  setForm={setAddForm}
                  fileInputRef={addFileRef}
                />

                <div>
                  <button className="btn px-8" disabled={savingAdd}>
                    {savingAdd ? 'Uploading & Saving...' : 'Save Service'}
                  </button>
                </div>
              </form>

              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {svcs.map((s) => (
                  <article
                    key={s._id}
                    className="group card overflow-hidden flex flex-col justify-between hover:-translate-y-1 hover:shadow-xl transition-all"
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => openEditServiceModal(s)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openEditServiceModal(s);
                        }
                      }}
                      className="cursor-pointer text-left"
                    >
                      <div className="relative h-44 w-full bg-[#320207] overflow-hidden">
                        <img
                          src={s.image || '/images/service-kundli.jpg'}
                          alt={s.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-3 left-3 bg-maroon/90 text-gold text-xs font-bold px-2.5 py-0.5 rounded-full border border-gold/50">
                          {s.category}
                        </span>
                        {s.popular && (
                          <span className="absolute top-3 right-3 bg-gold text-maroon text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                            ★ Most Requested
                          </span>
                        )}
                      </div>
                      <div className="p-4 space-y-2">
                        <h3 className="font-display font-bold text-lg text-maroon group-hover:text-[#B4690E] transition-colors">
                          {s.title}
                        </h3>
                        <p className="text-xs text-[#B4690E] font-semibold">✦ {s.mode || 'In-Person / Video Call'}</p>
                        <p className="text-sm text-stone-600 line-clamp-2">{s.description}</p>
                        <p className="text-xs text-stone-500">
                          {(s.benefits || []).length} Benefits • {(s.included || []).length} Included items
                        </p>
                      </div>
                    </div>

                    <div className="px-4 py-3 bg-stone-50 border-t border-amber-100 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditServiceModal(s)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white text-xs font-bold transition cursor-pointer"
                      >
                        <EditIcon />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmState({
                            url: '/admin/services/' + s._id,
                            title: 'Delete Service',
                            message: `Are you sure you want to delete "${s.title}"? It will be removed immediately from the website and Cloudinary.`,
                            doneMsg: 'Service deleted & removed live from website',
                            syncType: 'services_updated',
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white text-xs font-bold transition cursor-pointer"
                      >
                        <TrashIcon />
                        <span>Delete</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {/* 3. USERS TAB */}
          {tab === 'users' && (
            <div className="space-y-6">
              <div className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-maroon">
                    Registered Users &amp; Connected Services ({filteredUsers.length})
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                    Clean view of every devotee, their contact info, booked services, and inquiries.
                  </p>
                </div>
                <input
                  type="search"
                  className="inp sm:w-72"
                  placeholder="Search user name, email, service..."
                  value={userSearch}
                  onChange={(e) => {
                    setUserSearch(e.target.value);
                    setUserPage(1);
                  }}
                />
              </div>

              <div className="space-y-5">
                {filteredUsers.length === 0 ? (
                  <div className="card p-8 text-center text-stone-500">No users found.</div>
                ) : (
                  paginateItems(filteredUsers, userPage, 10).slice.map((u) => {
                    const userApps = apps.filter((a) => a.user?._id === u._id);
                    const userContacts = contacts.filter(
                      (c) =>
                        (c.email && c.email.toLowerCase() === (u.email || '').toLowerCase()) ||
                        (u.mobile && c.phone === u.mobile)
                    );

                    return (
                      <div key={u._id} className="card overflow-hidden">
                        {/* Clean User Header Bar */}
                        <div className="p-5 bg-gradient-to-r from-amber-50/70 to-white border-b border-amber-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="w-12 h-12 rounded-full bg-maroon text-gold font-display font-bold flex items-center justify-center text-xl shrink-0 border-2 border-gold shadow-xs">
                              {(u.name || 'U').charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-display font-bold text-xl text-maroon truncate">
                                  {u.name}
                                </h3>
                                <span className="text-[11px] font-bold bg-amber-100 text-maroon px-2.5 py-0.5 rounded-full">
                                  {userApps.length} Booking{userApps.length === 1 ? '' : 's'}
                                </span>
                                {userContacts.length > 0 && (
                                  <span className="text-[11px] font-bold bg-orange-100 text-[#B4690E] px-2.5 py-0.5 rounded-full">
                                    {userContacts.length} Inquir{userContacts.length === 1 ? 'y' : 'ies'}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-stone-600">
                                <a href={`mailto:${u.email}`} className="hover:text-maroon transition break-all">
                                  ✉️ {u.email}
                                </a>
                                <span className="font-semibold text-stone-800">
                                  📞 {u.mobile || 'No mobile'}
                                </span>
                                <span className="text-stone-400">
                                  Joined {new Date(u.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingUser({
                                  _id: u._id,
                                  name: u.name || '',
                                  email: u.email || '',
                                  mobile: u.mobile || '',
                                })
                              }
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white text-xs font-bold transition cursor-pointer"
                            >
                              <EditIcon />
                              <span>Edit User</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  url: '/admin/users/' + u._id,
                                  title: 'Delete User Account',
                                  message: `Delete user "${u.name}" (${u.email}) and all their booked appointments?`,
                                  doneMsg: 'User deleted successfully',
                                  syncType: 'users_updated',
                                })
                              }
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white text-xs font-bold transition cursor-pointer"
                            >
                              <TrashIcon />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>

                        {/* Clean Structured Activity Columns (with 10-per-page pagination if > 10) */}
                        <UserActivityColumns userApps={userApps} userContacts={userContacts} />
                      </div>
                    );
                  })
                )}
              </div>

              <Pagination
                page={userPage}
                totalItems={filteredUsers.length}
                pageSize={10}
                onPageChange={setUserPage}
              />

              {contacts.length > 0 && (() => {
                const pagedContacts = paginateItems(contacts, inquiryPage, 10);
                return (
                  <div className="card overflow-hidden">
                    <div className="bg-maroon text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-gold">
                        All Website Service Inquiries ({contacts.length})
                      </h3>
                      <span className="text-xs text-amber-200">
                        Page {pagedContacts.safePage} of {pagedContacts.totalPages}
                      </span>
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-xs sm:text-sm text-left">
                        <thead className="bg-amber-50 text-maroon border-b border-amber-200">
                          <tr>
                            <th className="p-3 font-bold">Name</th>
                            <th className="p-3 font-bold">Contact</th>
                            <th className="p-3 font-bold">Service</th>
                            <th className="p-3 font-bold">Subject &amp; Message</th>
                            <th className="p-3 font-bold">Date</th>
                            <th className="p-3 font-bold text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pagedContacts.slice.map((c) => (
                            <tr key={c.id} className="border-b border-stone-100 hover:bg-amber-50/40">
                              <td className="p-3 font-semibold text-maroon whitespace-nowrap">{c.name}</td>
                              <td className="p-3 text-stone-600">
                                <a href={`tel:${c.phone}`} className="font-medium hover:text-maroon block">
                                  {c.phone}
                                </a>
                                <a href={`mailto:${c.email}`} className="text-xs hover:text-maroon break-all">
                                  {c.email}
                                </a>
                              </td>
                              <td className="p-3">
                                <span className="inline-block text-xs font-bold bg-amber-100 text-maroon px-2.5 py-0.5 rounded-full whitespace-nowrap">
                                  {c.service}
                                </span>
                              </td>
                              <td className="p-3 text-stone-600 max-w-xs">
                                <p className="font-semibold text-stone-800">{c.subject}</p>
                                <p className="text-xs text-stone-500 mt-0.5">{c.message}</p>
                              </td>
                              <td className="p-3 text-xs text-stone-500 whitespace-nowrap">
                                {new Date(c.createdAt).toLocaleDateString()}
                              </td>
                              <td className="p-3 text-right">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmState({
                                      url: '/admin/contacts/' + c.id,
                                      title: 'Delete Inquiry',
                                      message: `Delete inquiry from "${c.name}" (${c.service})?`,
                                      doneMsg: 'Inquiry deleted',
                                    })
                                  }
                                  className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition cursor-pointer"
                                  title="Delete Inquiry"
                                >
                                  <TrashIcon />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Responsive Cards for Inquiries */}
                    <div className="md:hidden divide-y divide-amber-100">
                      {pagedContacts.slice.map((c) => (
                        <div key={c.id} className="p-4 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-display font-bold text-base text-maroon">{c.name}</p>
                              <span className="inline-block mt-1 text-[11px] font-bold bg-amber-100 text-maroon px-2.5 py-0.5 rounded-full">
                                {c.service}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  url: '/admin/contacts/' + c.id,
                                  title: 'Delete Inquiry',
                                  message: `Delete inquiry from "${c.name}" (${c.service})?`,
                                  doneMsg: 'Inquiry deleted',
                                })
                              }
                              className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition"
                              title="Delete Inquiry"
                            >
                              <TrashIcon />
                            </button>
                          </div>
                          <div className="text-xs text-stone-600 space-y-0.5">
                            <a href={`tel:${c.phone}`} className="font-semibold text-stone-800 block">
                              📞 {c.phone}
                            </a>
                            <a href={`mailto:${c.email}`} className="break-all block">
                              ✉️ {c.email}
                            </a>
                          </div>
                          <div className="bg-amber-50/50 border border-amber-100 rounded-lg p-2.5 text-xs">
                            <p className="font-bold text-stone-800">{c.subject}</p>
                            <p className="text-stone-600 mt-0.5">{c.message}</p>
                          </div>
                          <p className="text-[11px] text-stone-400">
                            {new Date(c.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="px-4 sm:px-5 pb-4">
                      <Pagination
                        compact
                        page={pagedContacts.safePage}
                        totalItems={contacts.length}
                        pageSize={10}
                        onPageChange={setInquiryPage}
                      />
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* 4. APPOINTMENTS TAB */}
          {tab === 'apps' && (
            <div className="space-y-5">
              <div className="card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-maroon">
                    All Booked Appointments ({filteredApps.length})
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                    Organized view of every booking, user details, consultation mode, and live status.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <input
                    type="search"
                    className="inp sm:w-64"
                    placeholder="Search user, mobile, service..."
                    value={appSearch}
                    onChange={(e) => {
                      setAppSearch(e.target.value);
                      setAppPage(1);
                    }}
                  />
                  <select
                    className="inp sm:w-40"
                    value={appFilter}
                    onChange={(e) => {
                      setAppFilter(e.target.value);
                      setAppPage(1);
                    }}
                  >
                    {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                {filteredApps.length === 0 ? (
                  <div className="card p-8 text-center text-stone-500">No appointments match your filter.</div>
                ) : (
                  paginateItems(filteredApps, appPage, 10).slice.map((a) => {
                    const info = parseBookingNote(a.note);
                    const clientName = info.name || a.user?.name || 'Devotee';
                    const clientMobile = info.mobile || a.user?.mobile || 'Not provided';

                    return (
                      <article key={a._id} className="card overflow-hidden">
                        {/* Card Header Bar */}
                        <div className="px-5 py-4 bg-gradient-to-r from-amber-50/80 to-white border-b border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="font-display font-bold text-lg sm:text-xl text-maroon">
                              {a.service?.title || 'Consultation'}
                            </h3>
                            <span className="text-xs font-bold bg-amber-100 text-maroon px-2.5 py-0.5 rounded-full">
                              {a.service?.category || 'Vedic'}
                            </span>
                            <span
                              className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                                STATUS_COLORS[a.status] || STATUS_COLORS.Pending
                              }`}
                            >
                              {a.status}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label="Appointment Status"
                              className="inp !w-auto !py-1.5 text-xs sm:text-sm font-semibold"
                              value={a.status}
                              onChange={async (e) => {
                                await api.put(`/admin/appointments/${a._id}/status`, {
                                  status: e.target.value,
                                });
                                toast.success('Status updated');
                                emitLocalSync('appointments_updated');
                                load();
                              }}
                            >
                              {['Pending', 'Confirmed', 'Completed', 'Cancelled'].map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() =>
                                setEditingApp({
                                  _id: a._id,
                                  title: a.service?.title || 'Appointment',
                                  userName: clientName,
                                  date: a.date || '',
                                  status: a.status || 'Pending',
                                  note: a.note || '',
                                })
                              }
                              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white text-xs font-bold transition cursor-pointer"
                              title="Edit Appointment"
                            >
                              <EditIcon />
                              <span className="hidden sm:inline">Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  url: '/admin/appointments/' + a._id,
                                  title: 'Delete Appointment',
                                  message: `Delete appointment for "${clientName}" (${a.service?.title || 'Service'})?`,
                                  doneMsg: 'Appointment deleted',
                                  syncType: 'appointments_updated',
                                })
                              }
                              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white text-xs font-bold transition cursor-pointer"
                              title="Delete Appointment"
                            >
                              <TrashIcon />
                              <span className="hidden sm:inline">Delete</span>
                            </button>
                          </div>
                        </div>

                        {/* Spacious 4-Column Detail Grid */}
                        <div className="p-5 space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                            <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-3">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                Client Details
                              </p>
                              <p className="text-sm font-bold text-maroon mt-1">{clientName}</p>
                              <p className="text-xs text-stone-600 mt-0.5 break-all">{a.user?.email || 'N/A'}</p>
                              <p className="text-xs font-semibold text-stone-700 mt-0.5">📞 {clientMobile}</p>
                            </div>

                            <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-3">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                Consultation
                              </p>
                              <p className="text-sm font-bold text-maroon mt-1">
                                {info.mode || a.service?.mode || 'In-Person / Video Call'}
                              </p>
                              <p className="text-xs text-stone-600 mt-0.5">
                                Acharya: <b>{info.acharya || 'Acharya Rekhaa'}</b>
                              </p>
                            </div>

                            <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-3">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                Schedule
                              </p>
                              <p className="text-sm font-bold text-maroon mt-1">{a.date}</p>
                              <p className="text-[11px] text-stone-500 mt-0.5">
                                Booked {new Date(a.createdAt).toLocaleString()}
                              </p>
                            </div>

                            <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-3">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                Birth Details / Location
                              </p>
                              <p className="text-sm font-medium text-stone-700 mt-1">
                                {info.details || 'Not specified'}
                              </p>
                            </div>
                          </div>

                          {info.question && (
                            <div className="bg-orange-50/70 border border-amber-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-stone-700">
                              <span className="font-bold text-maroon uppercase text-[11px] tracking-wider block mb-0.5">
                                Client Question / Intention
                              </span>
                              {info.question}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>

              <Pagination
                page={appPage}
                totalItems={filteredApps.length}
                pageSize={10}
                onPageChange={setAppPage}
              />
            </div>
          )}
        </main>
      </div>

      {/* Centered Edit Service Modal Popup */}
      {editSvcModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
          onClick={() => setEditSvcModal(null)}
        >
          <form
            onSubmit={handleSaveEditService}
            onClick={(e) => e.stopPropagation()}
            className="card w-full max-w-4xl max-h-[90vh] overflow-y-auto p-5 sm:p-7 space-y-5 relative"
          >
            <button
              type="button"
              onClick={() => setEditSvcModal(null)}
              aria-label="Close edit service popup"
              className="sticky top-0 float-right z-10 w-9 h-9 rounded-full bg-maroon text-gold border border-gold font-bold flex items-center justify-center hover:bg-gold hover:text-maroon transition cursor-pointer"
            >
              ×
            </button>

            <div className="border-b border-amber-100 pb-3 pr-10">
              <h3 className="font-display font-bold text-xl sm:text-2xl text-maroon">
                Edit Service: {editSvcModal.title}
              </h3>
              <p className="text-xs text-stone-500">
                Changes save to MongoDB &amp; Cloudinary and update the website live.
              </p>
            </div>

            <ServiceFormFields
              form={editSvcModal}
              setForm={setEditSvcModal}
              fileInputRef={editFileRef}
            />

            <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-amber-100">
              <button type="button" className="btn-outline" onClick={() => setEditSvcModal(null)}>
                Cancel
              </button>
              <button className="btn px-7" disabled={savingEditSvc}>
                {savingEditSvc ? 'Updating...' : 'Update Service'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Centered Edit User Modal Popup */}
      {editingUser && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditingUser(null)}
        >
          <form
            onSubmit={saveUserEdit}
            onClick={(e) => e.stopPropagation()}
            className="card w-full max-w-md max-h-[90vh] overflow-y-auto p-6 space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setEditingUser(null)}
              className="absolute right-3 top-3 w-8 h-8 rounded-full bg-stone-100 hover:bg-maroon hover:text-gold font-bold flex items-center justify-center"
            >
              ×
            </button>
            <h3 className="font-display font-bold text-xl text-maroon">Edit User Details</h3>
            <div>
              <label className="block text-xs font-bold uppercase text-maroon mb-1">Full Name *</label>
              <input
                required
                className="inp"
                value={editingUser.name}
                onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-maroon mb-1">Email *</label>
              <input
                required
                type="email"
                className="inp"
                value={editingUser.email}
                onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-maroon mb-1">Mobile (10 Digits)</label>
              <input
                maxLength={10}
                className="inp"
                value={editingUser.mobile}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })
                }
              />
            </div>
            <div className="flex gap-2.5 pt-2">
              <button className="btn flex-1" disabled={savingUser}>
                {savingUser ? 'Saving...' : 'Save Changes'}
              </button>
              <button type="button" className="btn-outline" onClick={() => setEditingUser(null)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Centered Edit Appointment Modal Popup */}
      {editingApp && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditingApp(null)}
        >
          <form
            onSubmit={saveAppointmentEdit}
            onClick={(e) => e.stopPropagation()}
            className="card w-full max-w-md max-h-[90vh] overflow-y-auto p-6 space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setEditingApp(null)}
              className="absolute right-3 top-3 w-8 h-8 rounded-full bg-stone-100 hover:bg-maroon hover:text-gold font-bold flex items-center justify-center"
            >
              ×
            </button>
            <div>
              <h3 className="font-display font-bold text-xl text-maroon">Edit Appointment</h3>
              <p className="text-xs text-stone-500 mt-0.5">
                {editingApp.title} • {editingApp.userName}
              </p>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-maroon mb-1">Preferred Date *</label>
              <input
                type="date"
                required
                className="inp"
                value={editingApp.date}
                onChange={(e) => setEditingApp({ ...editingApp, date: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-maroon mb-1">Status *</label>
              <select
                className="inp"
                value={editingApp.status}
                onChange={(e) => setEditingApp({ ...editingApp, status: e.target.value })}
              >
                {['Pending', 'Confirmed', 'Completed', 'Cancelled'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-maroon mb-1">Booking Note</label>
              <textarea
                rows={3}
                className="inp"
                value={editingApp.note}
                onChange={(e) => setEditingApp({ ...editingApp, note: e.target.value })}
              />
            </div>
            <div className="flex gap-2.5 pt-2">
              <button className="btn flex-1" disabled={savingApp}>
                {savingApp ? 'Saving...' : 'Save Changes'}
              </button>
              <button type="button" className="btn-outline" onClick={() => setEditingApp(null)}>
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
