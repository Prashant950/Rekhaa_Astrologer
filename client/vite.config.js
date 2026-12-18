import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_JSON_PATH = path.resolve(__dirname, '..', 'db.json');

const readDb = () => {
  try {
    if (!fs.existsSync(DB_JSON_PATH)) return { contacts: [] };
    const parsed = JSON.parse(fs.readFileSync(DB_JSON_PATH, 'utf8') || '{}');
    return { contacts: [], ...parsed };
  } catch {
    return { contacts: [] };
  }
};

const writeDb = (data) => {
  fs.writeFileSync(DB_JSON_PATH, JSON.stringify(data, null, 2), 'utf8');
};

function dbJsonContactPlugin() {
  return {
    name: 'db-json-contact-api',
    configureServer(server) {
      server.middlewares.use('/local-api/contact', (req, res, next) => {
        if (req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(readDb().contacts || []));
          return;
        }
        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => { body += chunk; });
          req.on('end', () => {
            try {
              const { name = '', email = '', phone = '', subject = '', service = '', message = '', captchaToken = '' } = JSON.parse(body || '{}');
              const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
              const phoneClean = String(phone).replace(/\D/g, '');
              if (!String(captchaToken).startsWith('v2_') || String(name).trim().length < 2 || !emailRx.test(String(email).trim()) || !/^[6-9]\d{9}$/.test(phoneClean) || String(subject).trim().length < 3 || String(message).trim().length < 10) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ message: 'Please fill all fields with valid details.' }));
                return;
              }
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
              const db = readDb();
              db.contacts = [entry, ...(db.contacts || [])];
              writeDb(db);
              res.statusCode = 201;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ message: 'Thank you! Your message has been saved.', contact: entry }));
            } catch {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ message: 'Invalid JSON payload' }));
            }
          });
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), dbJsonContactPlugin()],
});
