const r = require('express').Router();
const c = require('../../controllers/admin/adminController');
const { protect, adminOnly } = require('../../middleware/auth');

const w = (f) => (q, s, n) => Promise.resolve(f(q, s, n)).catch(n);

r.use(protect, adminOnly);
r.get('/stats', w(c.stats));
r.get('/users', w(c.users));
r.route('/users/:id').put(w(c.updateUser)).delete(w(c.deleteUser));
r.get('/appointments', w(c.appointments));
r.put('/appointments/:id/status', w(c.setStatus));
r.route('/appointments/:id').put(w(c.updateAppointment)).delete(w(c.deleteAppointment));
r.post('/services', w(c.addService));
r.route('/services/:id').put(w(c.updateService)).delete(w(c.deleteService));
r.get('/contacts', w(c.contacts));
r.delete('/contacts/:id', w(c.deleteContact));

module.exports = r;
