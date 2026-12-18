const fs = require('fs');
const path = require('path');
const User = require('../../models/User');
const Service = require('../../models/Service');
const Appointment = require('../../models/Appointment');
const { uploadServiceImage, deleteCloudinaryImage } = require('../../config/cloudinary');
const { broadcast } = require('../../utils/events');

const DB_JSON_PATH = path.join(__dirname, '..', '..', '..', 'db.json');

const readContacts = () => {
  try {
    if (!fs.existsSync(DB_JSON_PATH)) return [];
    return JSON.parse(fs.readFileSync(DB_JSON_PATH, 'utf8') || '{}').contacts || [];
  } catch {
    return [];
  }
};

exports.stats = async (req, res) => {
  const [users, appointments, services, pending] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Appointment.countDocuments(),
    Service.countDocuments(),
    Appointment.countDocuments({ status: 'Pending' }),
  ]);
  res.json({
    users,
    appointments,
    services,
    pending,
    contacts: readContacts().length,
    recentAppointments: await Appointment.find()
      .populate('user', 'name email mobile')
      .populate('service', 'title category')
      .sort('-createdAt')
      .limit(5),
    recentUsers: await User.find({ role: 'user' })
      .select('-password -otp')
      .sort('-createdAt')
      .limit(5),
  });
};

exports.users = async (req, res) =>
  res.json(await User.find({ role: 'user' }).select('-password -otp').sort('-createdAt'));

exports.updateUser = async (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').toLowerCase().trim();
  const mobile = (req.body.mobile || '').replace(/\D/g, '');
  if (name.length < 2) return res.status(400).json({ message: 'Valid name required' });
  if (mobile && !/^[6-9]\d{9}$/.test(mobile)) return res.status(400).json({ message: 'Valid 10 digit mobile required' });

  const update = { name, mobile };
  if (email) update.email = email;

  const u = await User.findByIdAndUpdate(req.params.id, update, { new: true }).select('-password -otp');
  if (!u) return res.status(404).json({ message: 'User not found' });
  broadcast('users_updated', { id: u._id });
  broadcast('appointments_updated');
  res.json(u);
};

exports.deleteUser = async (req, res) => {
  await Appointment.deleteMany({ user: req.params.id });
  await User.findByIdAndDelete(req.params.id);
  broadcast('users_updated', { id: req.params.id });
  broadcast('appointments_updated');
  res.json({ message: 'Deleted' });
};

exports.appointments = async (req, res) =>
  res.json(
    await Appointment.find()
      .populate('user', 'name email mobile')
      .populate('service', 'title category mode image')
      .sort('-createdAt')
  );

exports.setStatus = async (req, res) => {
  const a = await Appointment.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );
  broadcast('appointments_updated', { id: req.params.id });
  res.json(a);
};

exports.updateAppointment = async (req, res) => {
  const { date, status, note } = req.body;
  const update = {};
  if (date) update.date = date;
  if (status) update.status = status;
  if (typeof note === 'string') update.note = note;
  const a = await Appointment.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!a) return res.status(404).json({ message: 'Appointment not found' });
  broadcast('appointments_updated', { id: a._id });
  res.json(a);
};

exports.deleteAppointment = async (req, res) => {
  const a = await Appointment.findByIdAndDelete(req.params.id);
  if (!a) return res.status(404).json({ message: 'Not found' });
  broadcast('appointments_updated', { id: req.params.id });
  res.json({ message: 'Deleted' });
};

exports.addService = async (req, res) => {
  const data = { ...req.body };
  if (data.image) {
    const uploaded = await uploadServiceImage(data.image);
    data.image = uploaded.url;
    data.imagePublicId = uploaded.publicId;
  }
  const svc = await Service.create(data);
  broadcast('services_updated', { action: 'add', id: svc._id });
  res.status(201).json(svc);
};

exports.updateService = async (req, res) => {
  const existing = await Service.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: 'Service not found' });

  const data = { ...req.body };
  if (data.image && data.image.startsWith('data:image/')) {
    const uploaded = await uploadServiceImage(data.image);
    if (existing.imagePublicId) {
      await deleteCloudinaryImage(existing.imagePublicId);
    }
    data.image = uploaded.url;
    data.imagePublicId = uploaded.publicId;
  }

  const updated = await Service.findByIdAndUpdate(req.params.id, data, { new: true });
  broadcast('services_updated', { action: 'update', id: updated._id });
  res.json(updated);
};

exports.deleteService = async (req, res) => {
  const existing = await Service.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: 'Service not found' });
  if (existing.imagePublicId) {
    await deleteCloudinaryImage(existing.imagePublicId);
  }
  await Service.findByIdAndDelete(req.params.id);
  broadcast('services_updated', { action: 'delete', id: req.params.id });
  res.json({ message: 'Deleted' });
};

exports.contacts = (req, res) => res.json(readContacts());

exports.deleteContact = (req, res) => {
  try {
    const list = readContacts().filter((c) => c.id !== req.params.id);
    const parsed = fs.existsSync(DB_JSON_PATH)
      ? JSON.parse(fs.readFileSync(DB_JSON_PATH, 'utf8') || '{}')
      : {};
    fs.writeFileSync(
      DB_JSON_PATH,
      JSON.stringify({ ...parsed, contacts: list }, null, 2),
      'utf8'
    );
    res.json({ message: 'Inquiry deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete inquiry' });
  }
};
