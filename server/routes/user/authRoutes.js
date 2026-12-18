const r = require('express').Router();
const c = require('../../controllers/user/authController');
const { protect } = require('../../middleware/auth');

const w = (f) => (q, s, n) => Promise.resolve(f(q, s, n)).catch(n);

r.post('/register', w(c.register));
r.post('/login', w(c.login));
r.post('/forgot-password', w(c.forgotPassword));
r.post('/reset-password', w(c.resetPassword));
r.route('/me').get(protect, c.me).put(protect, w(c.updateMe));

module.exports = r;
