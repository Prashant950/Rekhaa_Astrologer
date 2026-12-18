const m = require('mongoose');

module.exports = m.model(
  'Service',
  new m.Schema(
    {
      title: { type: String, required: true, trim: true },
      description: { type: String, default: '' },
      fullDetails: { type: String, default: '' },
      mode: { type: String, default: 'In-Person / Video Call' },
      benefits: { type: [String], default: [] },
      included: { type: [String], default: [] },
      popular: { type: Boolean, default: false },
      price: { type: Number, default: 0 },
      image: { type: String, default: '' },
      imagePublicId: { type: String, default: '' },
      category: { type: String, default: 'Astrology' },
    },
    { timestamps: true }
  )
);
