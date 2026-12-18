import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api';
import { ACHARYA_REKHAA } from '../data';
import { emitLocalSync } from '../context/ServicesContext';
import useBodyScrollLock from '../hooks/useBodyScrollLock';

export default function BookModal({ service, onClose, onDone }) {
  useBodyScrollLock(Boolean(service));
  const [date, setDate] = useState('');
  const [mode, setMode] = useState('In-Person / Kendra Visit');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  if (!service) return null;

  const go = async (e) => {
    e.preventDefault();
    if (!date) return toast.error('Please select a preferred date');
    try {
      setBusy(true);
      const compiledNote = [`Mode: ${mode}`, `Acharya: ${ACHARYA_REKHAA.name}`, note.trim()]
        .filter(Boolean)
        .join(' | ');
      await api.post('/user/appointments', {
        service: service._id,
        date,
        time: 'As Scheduled',
        note: compiledNote,
      });
      emitLocalSync('appointments_updated');
      toast.success('Appointment booked successfully!');
      onDone?.();
      onClose();
    } catch (er) {
      toast.error(er.response?.data?.message || 'Unable to book right now. Please sign in or check server.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={go}
        onClick={(e) => e.stopPropagation()}
        className="card p-5 sm:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto space-y-4 relative"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close booking modal"
          className="absolute right-3 top-3 w-8 h-8 rounded-full bg-stone-100 hover:bg-maroon hover:text-gold flex items-center justify-center text-lg font-bold transition"
        >
          ×
        </button>

        <div className="pr-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#B4690E]">
            Confirm Consultation
          </span>
          <h3 className="text-xl font-bold text-maroon mt-0.5">
            Book: {service.title}
          </h3>
          <p className="text-xs text-stone-600 mt-0.5">
            With <b>{ACHARYA_REKHAA.name}</b>
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">Consultation Mode</label>
          <select className="inp" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option>In-Person / Kendra Visit</option>
            <option>Home / Site Visit</option>
            <option>Online Video Call</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">Preferred Date *</label>
          <input
            type="date"
            required
            min={new Date().toISOString().split('T')[0]}
            className="inp"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">
            Birth Details / Address / Note (Optional)
          </label>
          <textarea
            rows={3}
            className="inp"
            placeholder="Share DOB, Birth Place, or your questions for Acharya Rekhaa..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button className="btn flex-1" disabled={busy}>
            {busy ? 'Booking...' : 'Confirm Booking'}
          </button>
          <button
            type="button"
            className="btn-outline sm:w-28 !border-stone-300 !text-stone-700 hover:!bg-stone-100"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
