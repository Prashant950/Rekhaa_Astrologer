require('dotenv').config();
const fs = require('fs'), path = require('path');
const express = require('express'), cors = require('cors'), connectDB = require('./config/db');
const { sendContactEmails } = require('./utils/mailer');
const app = express();
const DB_JSON_PATH = path.join(__dirname, '..', 'db.json');

const readDbJson = () => {
  try {
    if (!fs.existsSync(DB_JSON_PATH)) return { contacts: [] };
    const parsed = JSON.parse(fs.readFileSync(DB_JSON_PATH, 'utf8') || '{}');
    return { contacts: [], ...parsed };
  } catch {
    return { contacts: [] };
  }
};

const writeDbJson = (data) => {
  fs.writeFileSync(DB_JSON_PATH, JSON.stringify(data, null, 2), 'utf8');
};

const envOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((url) => url.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([...envOrigins, 'http://localhost:5173', 'http://127.0.0.1:5173'])
);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const cleanOrigin = origin.replace(/\/+$/, '');
    if (envOrigins.length === 0 || allowedOrigins.includes('*') || allowedOrigins.includes(cleanOrigin)) {
      return callback(null, cleanOrigin);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use('/api/user', require('./routes/user/authRoutes'));
app.use('/api/user', require('./routes/user/appointmentRoutes'));
app.use('/api/admin', require('./routes/admin/adminRoutes'));

app.get('/api/contact', (req, res) => {
  const db = readDbJson();
  res.json(db.contacts || []);
});

app.post('/api/contact', async (req, res) => {
  const { name = '', email = '', phone = '', subject = '', service = '', message = '', captchaToken = '' } = req.body || {};
  const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneClean = String(phone).replace(/\D/g, '');

  if (!String(captchaToken).startsWith('v2_')) return res.status(400).json({ message: 'Please complete the human verification check' });
  if (String(name).trim().length < 2) return res.status(400).json({ message: 'Please enter a valid full name' });
  if (!emailRx.test(String(email).trim())) return res.status(400).json({ message: 'Please enter a valid email address' });
  if (!/^[6-9]\d{9}$/.test(phoneClean)) return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number' });
  if (String(subject).trim().length < 3) return res.status(400).json({ message: 'Please enter a subject (min 3 characters)' });
  if (String(message).trim().length < 10) return res.status(400).json({ message: 'Please enter a message (min 10 characters)' });

  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    phone: phoneClean,
    subject: String(subject).trim(),
    service: String(service || 'General Inquiry').trim(),
    message: String(message).trim(),
    createdAt: new Date().toISOString(),
  };

  const db = readDbJson();
  db.contacts = [entry, ...(db.contacts || [])];
  writeDbJson(db);

  const emailResults = await sendContactEmails(entry);
  const allEmailsSent = emailResults.every((r) => r.status === 'fulfilled' && r.value?.ok);

  res.status(201).json({
    message: allEmailsSent
      ? 'Thank you! Your message has been saved & confirmation email sent.'
      : 'Your message has been saved! (Email notification could not be delivered right now.)',
    contact: entry,
    emailSent: allEmailsSent,
  });
});

app.use((e, req, res, next) => res.status(500).json({ message: e.message }));
connectDB().then(() => app.listen(process.env.PORT || 5000, () => console.log('Server running')));
