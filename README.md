# Astrologer Website
1. Start MongoDB, then: `cd server && npm i && npm run seed && npm run dev`  (admin: admin@astro.com / Admin@123 — change in server/.env)
2. `cd client && npm i && npm run dev`  -> http://localhost:5173
OTP is printed in the server console (plug nodemailer/SMS into authController.forgotPassword for production).
Replace VIDEO_ID_x in client/src/data.js with real YouTube IDs.
