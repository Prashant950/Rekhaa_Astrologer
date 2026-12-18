const fs = require('fs');
const path = require('path');
const Appointment = require('../../models/Appointment');
const Service = require('../../models/Service');
const { broadcast } = require('../../utils/events');
const { sendAppointmentEmails } = require('../../utils/mailer');

const DB_JSON_PATH = path.join(__dirname, '..', '..', '..', 'db.json');

const readDb = () => {
  try {
    if (!fs.existsSync(DB_JSON_PATH)) return { contacts: [] };
    const parsed = JSON.parse(fs.readFileSync(DB_JSON_PATH, 'utf8') || '{}');
    return { contacts: [], ...parsed };
  } catch {
    return { contacts: [] };
  }
};

const writeDb = (data) => {
  fs.writeFileSync(DB_JSON_PATH, JSON.stringify(data, null, 2), 'utf8');
};

const ownsContact = (c, user) => {
  const emailMatch =
    c.email && user.email && c.email.toLowerCase() === user.email.toLowerCase();
  const phoneMatch = user.mobile && c.phone && c.phone === user.mobile;
  return Boolean(emailMatch || phoneMatch);
};

exports.services = async (req, res) => res.json(await Service.find().sort('createdAt'));

exports.create = async (req, res) => {
  const { service, date, time, note } = req.body;
  if (!service || !date || !time) return res.status(400).json({ message: 'Service, date and time required' });

  let serviceDoc = null;
  try {
    serviceDoc = await Service.findById(service).select('title category mode');
  } catch {
    serviceDoc = null;
  }

  const a = await Appointment.create({ user: req.user._id, service, date, time, note });
  broadcast('appointments_updated', { id: a._id });

  await sendAppointmentEmails({
    appointment: a,
    user: req.user,
    serviceDoc,
  });

  res.status(201).json(a);
};

exports.mine = async (req, res) =>
  res.json(
    await Appointment.find({ user: req.user._id })
      .populate('service', 'title category mode image')
      .sort('-createdAt')
  );

exports.update = async (req, res) => {
  const { service, date, time, note } = req.body;
  const update = { date, time: time || 'As Scheduled', note };
  if (service) update.service = service;

  const a = await Appointment.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    update,
    { new: true }
  ).populate('service', 'title category mode image');
  if (!a) return res.status(404).json({ message: 'Not found' });
  broadcast('appointments_updated', { id: a._id });
  res.json(a);
};

exports.remove = async (req, res) => {
  const a = await Appointment.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!a) return res.status(404).json({ message: 'Not found' });
  broadcast('appointments_updated', { id: a._id });
  res.json({ message: 'Deleted' });
};

exports.myInquiries = (req, res) => {
  const db = readDb();
  const list = (db.contacts || []).filter((c) => ownsContact(c, req.user));
  res.json(list);
};

exports.updateInquiry = (req, res) => {
  const { name = '', phone = '', service = '', subject = '', message = '' } = req.body || {};
  const phoneClean = String(phone).replace(/\D/g, '');
  if (String(name).trim().length < 2) return res.status(400).json({ message: 'Valid full name required' });
  if (!/^[6-9]\d{9}$/.test(phoneClean)) return res.status(400).json({ message: 'Valid 10-digit mobile required' });
  if (!String(service).trim()) return res.status(400).json({ message: 'Service is required' });
  if (String(subject).trim().length < 3) return res.status(400).json({ message: 'Subject min 3 characters' });
  if (String(message).trim().length < 10) return res.status(400).json({ message: 'Message min 10 characters' });

  const db = readDb();
  const idx = (db.contacts || []).findIndex(
    (c) => c.id === req.params.id && ownsContact(c, req.user)
  );
  if (idx === -1) return res.status(404).json({ message: 'Inquiry not found' });

  db.contacts[idx] = {
    ...db.contacts[idx],
    name: String(name).trim(),
    phone: phoneClean,
    service: String(service).trim(),
    subject: String(subject).trim(),
    message: String(message).trim(),
    updatedAt: new Date().toISOString(),
  };
  writeDb(db);
  broadcast('users_updated');
  res.json(db.contacts[idx]);
};

exports.removeInquiry = (req, res) => {
  const db = readDb();
  const idx = (db.contacts || []).findIndex(
    (c) => c.id === req.params.id && ownsContact(c, req.user)
  );
  if (idx === -1) return res.status(404).json({ message: 'Inquiry not found' });
  db.contacts.splice(idx, 1);
  writeDb(db);
  broadcast('users_updated');
  res.json({ message: 'Inquiry deleted' });
};
