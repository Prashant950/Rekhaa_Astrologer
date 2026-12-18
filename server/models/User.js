const m = require('mongoose');
module.exports = m.model('User', new m.Schema({
  name: { type: String, required: true }, email: { type: String, required: true, unique: true, lowercase: true },
  mobile: { type: String, default: '' }, password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' }, otp: String, otpExpiry: Date
}, { timestamps: true }));
