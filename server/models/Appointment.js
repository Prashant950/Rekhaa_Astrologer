const m = require('mongoose');
module.exports = m.model('Appointment', new m.Schema({
  user: { type: m.Schema.Types.ObjectId, ref: 'User', required: true },
  service: { type: m.Schema.Types.ObjectId, ref: 'Service', required: true },
  date: { type: String, required: true }, time: { type: String, required: true }, note: String,
  status: { type: String, enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'], default: 'Pending' }
}, { timestamps: true }));
