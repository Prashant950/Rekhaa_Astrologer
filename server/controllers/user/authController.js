const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../../models/User');
const { broadcast } = require('../../utils/events');

const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
const pub = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  mobile: u.mobile,
  role: u.role,
  createdAt: u.createdAt,
});
const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

exports.register = async (req, res) => {
  const { name, password, mobile } = req.body;
  const email = (req.body.email || '').toLowerCase().trim();
  if (!name || name.trim().length < 3) return res.status(400).json({ message: 'Full name min 3 characters' });
  if (!emailRx.test(email)) return res.status(400).json({ message: 'Valid email required' });
  if (!password || password.length < 6) return res.status(400).json({ message: 'Password min 6 characters' });
  if (mobile && !/^[6-9]\d{9}$/.test(mobile)) return res.status(400).json({ message: 'Valid 10 digit mobile required' });
  if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already registered' });

  const hashedPassword = await bcrypt.hash(password, 10);
  // Always enforce 'user' role on public registration
  const u = await User.create({
    name: name.trim(),
    email,
    mobile: (mobile || '').trim(),
    password: hashedPassword,
    role: 'user',
  });
  broadcast('users_updated', { id: u._id });
  res.status(201).json({ token: sign(u), user: pub(u) });
};

exports.login = async (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) return res.status(400).json({ message: 'All fields required' });
  const u = await User.findOne({ $or: [{ email: identifier.toLowerCase().trim() }, { mobile: identifier.trim() }] });
  if (!u) return res.status(404).json({ message: 'Register Now' });
  if (!(await bcrypt.compare(password, u.password))) return res.status(400).json({ message: 'Wrong password' });
  res.json({ token: sign(u), user: pub(u) });
};

exports.forgotPassword = async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').toLowerCase().trim() });
  if (!u) return res.status(404).json({ message: 'Register Now' });
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  u.otp = await bcrypt.hash(otp, 10);
  u.otpExpiry = Date.now() + 10 * 60 * 1000;
  await u.save();
  console.log(`OTP for ${u.email}: ${otp}`);
  res.json({ message: 'OTP sent to your email' });
};

exports.resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;
  const u = await User.findOne({ email: (email || '').toLowerCase().trim() });
  if (!u || !u.otp || u.otpExpiry < Date.now() || !(await bcrypt.compare(String(otp), u.otp))) {
    return res.status(400).json({ message: 'Invalid or expired OTP' });
  }
  if (!newPassword || newPassword.length < 6) return res.status(400).json({ message: 'Password min 6 characters' });
  u.password = await bcrypt.hash(newPassword, 10);
  u.otp = undefined;
  u.otpExpiry = undefined;
  await u.save();
  res.json({ message: 'Password changed successfully' });
};

exports.me = (req, res) => res.json({ user: pub(req.user) });

exports.updateMe = async (req, res) => {
  const name = (req.body.name || '').trim();
  const mobile = (req.body.mobile || '').replace(/\D/g, '');
  if (name.length < 3) return res.status(400).json({ message: 'Full name min 3 characters' });
  if (mobile && !/^[6-9]\d{9}$/.test(mobile)) return res.status(400).json({ message: 'Valid 10 digit mobile required' });

  const u = await User.findByIdAndUpdate(
    req.user._id,
    { name, mobile },
    { new: true }
  ).select('-password -otp');
  broadcast('users_updated', { id: u._id });
  res.json({ user: pub(u) });
};
