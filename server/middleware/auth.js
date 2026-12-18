const jwt = require('jsonwebtoken'), User = require('../models/User');
exports.protect = async (req, res, next) => {
  try {
    const t = (req.headers.authorization || '').split(' ')[1];
    if (!t) return res.status(401).json({ message: 'Login required' });
    req.user = await User.findById(jwt.verify(t, process.env.JWT_SECRET).id).select('-password -otp');
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    next();
  } catch { res.status(401).json({ message: 'Invalid token' }); }
};
exports.adminOnly = (req, res, next) => req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Admin only' });
