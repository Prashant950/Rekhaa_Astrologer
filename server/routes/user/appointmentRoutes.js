const r = require('express').Router();
const c = require('../../controllers/user/appointmentController');
const { protect } = require('../../middleware/auth');
const { subscribe } = require('../../utils/events');

const w = (f) => (q, s, n) => Promise.resolve(f(q, s, n)).catch(n);

r.get('/events', subscribe);
r.get('/services', w(c.services));
r.route('/appointments').get(protect, w(c.mine)).post(protect, w(c.create));
r.route('/appointments/:id').put(protect, w(c.update)).delete(protect, w(c.remove));
r.get('/inquiries', protect, w(c.myInquiries));
r.route('/inquiries/:id').put(protect, w(c.updateInquiry)).delete(protect, w(c.removeInquiry));

module.exports = r;
