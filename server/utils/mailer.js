const nodemailer = require('nodemailer');

const ADMIN_NOTIFY_EMAIL = process.env.NOTIFY_ADMIN_EMAIL || 'ps2233795@gmail.com';
const FROM_EMAIL = process.env.EMAIL_USER || 'ts3173910@gmail.com';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.EMAIL_PORT || 465),
  secure: Number(process.env.EMAIL_PORT || 465) === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    // Allow Windows antivirus / corporate proxy SSL inspection certs in non-production
    rejectUnauthorized:
      process.env.NODE_ENV === 'production' && process.env.SMTP_ALLOW_SELF_SIGNED !== 'true',
  },
});

const esc = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatIST = (dateInput = new Date()) => {
  try {
    return new Date(dateInput).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return new Date().toISOString();
  }
};

function renderRows(rows) {
  return rows
    .filter(([, val]) => val !== undefined && val !== null && String(val).trim() !== '')
    .map(
      ([label, val]) => `
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #f3e6cf;width:36%;font-size:13px;font-weight:700;color:#4b030b;background-color:#fffaf2;vertical-align:top;">
          ${esc(label)}
        </td>
        <td style="padding:10px 14px;border-bottom:1px solid #f3e6cf;font-size:13px;color:#292524;vertical-align:top;line-height:1.5;">
          ${esc(val)}
        </td>
      </tr>`
    )
    .join('');
}

function wrapLayout({ badge, heading, subheading, bodyHtml, footerNote }) {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background-color:#f6f1eb;font-family:'Segoe UI',Arial,sans-serif;color:#1c1917;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f6f1eb;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:2px solid #F6AB23;box-shadow:0 8px 28px rgba(75,3,11,0.12);">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#4b030b 0%,#6d0a15 55%,#4b030b 100%);background-color:#4b030b;padding:28px 24px;text-align:center;border-bottom:4px solid #F6AB23;">
              <p style="margin:0 0 8px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#F6AB23;font-weight:700;">
                ${esc(badge)}
              </p>
              <h1 style="margin:0;font-family:Georgia,serif;font-size:24px;line-height:1.3;color:#ffffff;font-weight:700;">
                ${esc(heading)}
              </h1>
              <p style="margin:8px 0 0;font-size:13px;color:#fde68a;line-height:1.5;">
                ${esc(subheading)}
              </p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding:26px 24px;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#4b030b;padding:18px 24px;text-align:center;border-top:2px solid #F6AB23;">
              <p style="margin:0 0 6px;font-family:Georgia,serif;font-size:14px;font-weight:700;color:#F6AB23;">
                Acharya Rekhaa • Awaken | Align | Transform
              </p>
              <p style="margin:0 0 6px;font-size:12px;color:#fef3c7;">
                ${esc(footerNote || '24, Shastri Marg, Near Hanuman Mandir, Hazratganj, Lucknow, UP 226001')}
              </p>
              <p style="margin:0;font-size:11px;color:#fcd34d;">
                Helpline: +91 98765 43210 • namaste@acharyarekhaa.in
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function safeSend(mailOptions, label) {
  try {
    const info = await transporter.sendMail({
      from: `"Acharya Rekhaa Vedic Kendra" <${FROM_EMAIL}>`,
      ...mailOptions,
    });
    console.log(`Email sent (${label}) -> ${mailOptions.to} [${info.messageId}]`);
    return { ok: true, label, messageId: info.messageId };
  } catch (err) {
    console.error(`Email failed (${label}):`, err.message);
    return { ok: false, label, error: err.message };
  }
}

exports.verifyMailer = () => transporter.verify();

exports.sendContactEmails = async (contact) => {
  const submittedTime = formatIST(contact.createdAt);

  const adminHtml = wrapLayout({
    badge: '॥ ॐ श्री गणेशाय नमः ॥ • New Contact Inquiry',
    heading: `New Inquiry: ${contact.service}`,
    subheading: `Received from ${contact.name} via Acharya Rekhaa Contact Form`,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:14px;color:#44403c;line-height:1.6;">
        Namaste Admin, a visitor has submitted a new inquiry on the website. Full details are below:
      </p>
      <div style="margin-bottom:18px;padding:12px 16px;background-color:#fff7ed;border-left:4px solid #F6AB23;border-radius:8px;">
        <span style="font-size:11px;font-weight:700;text-transform:uppercase;color:#9a3412;">Selected Service / Topic</span>
        <div style="font-size:16px;font-weight:700;color:#4b030b;margin-top:2px;">${esc(contact.service)}</div>
      </div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #f3e6cf;border-radius:10px;overflow:hidden;border-collapse:collapse;">
        ${renderRows([
          ['Full Name', contact.name],
          ['Email Address', contact.email],
          ['Mobile Number', contact.phone],
          ['Selected Service', contact.service],
          ['Subject', contact.subject],
          ['Message', contact.message],
          ['Reference ID', contact.id],
          ['Submitted On', submittedTime],
        ])}
      </table>
      <p style="margin:18px 0 0;font-size:12px;color:#78716c;">
        Tip: Click <b>Reply</b> in your inbox to respond directly to ${esc(contact.email)}.
      </p>
    `,
    footerNote: 'Admin Notification • Acharya Rekhaa Vedic Kendra',
  });

  const userHtml = wrapLayout({
    badge: '॥ शुभं भवतु ॥ • Inquiry Confirmation',
    heading: `Namaste ${contact.name} Ji`,
    subheading: 'Thank you for reaching out to Acharya Rekhaa',
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:14px;color:#44403c;line-height:1.65;">
        We have received your message regarding <b style="color:#4b030b;">${esc(contact.service)}</b>. Acharya Rekhaa’s coordination desk has noted your details and will connect with you shortly on <b style="color:#4b030b;">${esc(contact.phone)}</b>.
      </p>
      <div style="margin-bottom:18px;padding:14px 16px;background-color:#ecfdf5;border:1px solid #6ee7b7;border-radius:10px;">
        <p style="margin:0;font-size:13px;font-weight:700;color:#065f46;">
          ✓ Your inquiry is confirmed &amp; saved (Ref: #${esc(contact.id)})
        </p>
      </div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #f3e6cf;border-radius:10px;overflow:hidden;border-collapse:collapse;">
        ${renderRows([
          ['Service Selected', contact.service],
          ['Subject', contact.subject],
          ['Your Mobile', contact.phone],
          ['Your Message', contact.message],
          ['Submitted On', submittedTime],
        ])}
      </table>
      <div style="margin-top:22px;text-align:center;">
        <a href="https://wa.me/919876543210" style="display:inline-block;background-color:#F6AB23;color:#4b030b;font-weight:700;font-size:13px;text-decoration:none;padding:11px 22px;border-radius:8px;border:1px solid #d4890b;">
          Chat with Kendra Desk on WhatsApp
        </a>
      </div>
    `,
  });

  return Promise.allSettled([
    safeSend(
      {
        to: ADMIN_NOTIFY_EMAIL,
        replyTo: contact.email,
        subject: `📩 New Contact Inquiry: ${contact.service} — ${contact.name}`,
        html: adminHtml,
      },
      'contact-admin'
    ),
    safeSend(
      {
        to: contact.email,
        replyTo: ADMIN_NOTIFY_EMAIL,
        subject: `🙏 Thank You for Contacting Acharya Rekhaa (${contact.service})`,
        html: userHtml,
      },
      'contact-user'
    ),
  ]);
};

function parseBookingNote(noteStr) {
  const parts = String(noteStr || '')
    .split('|')
    .map((p) => p.trim())
    .filter(Boolean);

  const parsed = {
    formName: '',
    formMobile: '',
    mode: '',
    acharya: 'Acharya Rekhaa',
    details: '',
    extraNotes: [],
  };

  for (const part of parts) {
    if (part.startsWith('Name:')) parsed.formName = part.replace(/^Name:\s*/i, '').trim();
    else if (part.startsWith('Mobile:')) parsed.formMobile = part.replace(/^Mobile:\s*/i, '').trim();
    else if (part.startsWith('Mode:')) parsed.mode = part.replace(/^Mode:\s*/i, '').trim();
    else if (part.startsWith('Acharya:')) parsed.acharya = part.replace(/^Acharya:\s*/i, '').trim();
    else if (part.startsWith('Details:')) parsed.details = part.replace(/^Details:\s*/i, '').trim();
    else parsed.extraNotes.push(part);
  }
  return parsed;
}

exports.sendAppointmentEmails = async ({ appointment, user, serviceDoc }) => {
  const parsed = parseBookingNote(appointment.note);
  const displayName = parsed.formName || user?.name || 'Devotee';
  const displayMobile = parsed.formMobile || user?.mobile || 'Not provided';
  const serviceTitle = serviceDoc?.title || 'Vedic Consultation';
  const serviceCategory = serviceDoc?.category || 'Vedic Service';
  const consultationMode = parsed.mode || serviceDoc?.mode || 'In-Person / Video Call';
  const bookedOn = formatIST(appointment.createdAt);

  const adminHtml = wrapLayout({
    badge: '॥ ॐ श्री गणेशाय नमः ॥ • New Appointment Booked',
    heading: `New Booking: ${serviceTitle}`,
    subheading: `${displayName} booked an appointment for ${appointment.date}`,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:14px;color:#44403c;line-height:1.6;">
        Namaste Admin, a new appointment has been scheduled on your website. Complete user and service details are listed below:
      </p>
      <div style="margin-bottom:18px;padding:14px 16px;background-color:#fff7ed;border-left:4px solid #F6AB23;border-radius:8px;">
        <span style="font-size:11px;font-weight:700;text-transform:uppercase;color:#9a3412;">Booked Service</span>
        <div style="font-size:17px;font-weight:700;color:#4b030b;margin-top:2px;">
          ${esc(serviceTitle)} <span style="font-size:12px;font-weight:600;color:#b45309;">(${esc(serviceCategory)})</span>
        </div>
      </div>

      <h3 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:1px;color:#4b030b;">
        User &amp; Appointment Details
      </h3>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #f3e6cf;border-radius:10px;overflow:hidden;border-collapse:collapse;">
        ${renderRows([
          ['Form Name', displayName],
          ['Account Name', user?.name],
          ['Email Address', user?.email],
          ['Mobile Number', displayMobile],
          ['Service Selected', serviceTitle],
          ['Service Category', serviceCategory],
          ['Consultation Mode', consultationMode],
          ['Preferred Date', appointment.date],
          ['Consulting Acharya', parsed.acharya],
          ['Birth Details / Address', parsed.details || 'Not specified'],
          ['Question / Intention', parsed.extraNotes.join(' | ') || 'None'],
          ['Current Status', appointment.status || 'Pending'],
          ['Booking ID', String(appointment._id)],
          ['Booked On', bookedOn],
        ])}
      </table>
      <p style="margin:18px 0 0;font-size:12px;color:#78716c;">
        You can confirm or manage this appointment directly from your Admin Dashboard.
      </p>
    `,
    footerNote: 'Admin Booking Alert • Acharya Rekhaa Vedic Kendra',
  });

  const userHtml = wrapLayout({
    badge: '॥ शुभं भवतु ॥ • Appointment Confirmation',
    heading: `Namaste ${displayName} Ji`,
    subheading: `Your ${serviceTitle} session request has been received`,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:14px;color:#44403c;line-height:1.65;">
        Thank you for booking your sacred consultation with <b style="color:#4b030b;">${esc(parsed.acharya)}</b>. Your request has been recorded and our team will confirm your exact session slot on <b style="color:#4b030b;">${esc(displayMobile)}</b>.
      </p>
      <div style="margin-bottom:18px;padding:14px 16px;background-color:#ecfdf5;border:1px solid #6ee7b7;border-radius:10px;">
        <p style="margin:0;font-size:13px;font-weight:700;color:#065f46;">
          ✓ Appointment Received • Status: ${esc(appointment.status || 'Pending')}
        </p>
      </div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #f3e6cf;border-radius:10px;overflow:hidden;border-collapse:collapse;">
        ${renderRows([
          ['Service Booked', `${serviceTitle} (${serviceCategory})`],
          ['Consulting Acharya', parsed.acharya],
          ['Consultation Mode', consultationMode],
          ['Preferred Date', appointment.date],
          ['Your Name', displayName],
          ['Mobile Number', displayMobile],
          ['Birth Details / Address', parsed.details || 'Not specified'],
          ['Your Question / Note', parsed.extraNotes.join(' | ') || 'None'],
          ['Booking Reference', String(appointment._id)],
        ])}
      </table>
      <div style="margin-top:20px;padding:14px;background-color:#fffaf2;border:1px solid #fde68a;border-radius:10px;font-size:12px;color:#57534e;line-height:1.6;">
        <b>Next Steps:</b> You can view, reschedule, or update your appointment anytime inside your <b>User Dashboard</b>.
      </div>
      <div style="margin-top:20px;text-align:center;">
        <a href="https://wa.me/919876543210" style="display:inline-block;background-color:#F6AB23;color:#4b030b;font-weight:700;font-size:13px;text-decoration:none;padding:11px 22px;border-radius:8px;border:1px solid #d4890b;">
          Need Help? Message on WhatsApp
        </a>
      </div>
    `,
  });

  const tasks = [
    safeSend(
      {
        to: ADMIN_NOTIFY_EMAIL,
        replyTo: user?.email || undefined,
        subject: `📅 New Appointment: ${serviceTitle} — ${displayName} (${appointment.date})`,
        html: adminHtml,
      },
      'appointment-admin'
    ),
  ];

  if (user?.email) {
    tasks.push(
      safeSend(
        {
          to: user.email,
          replyTo: ADMIN_NOTIFY_EMAIL,
          subject: `✨ Appointment Booked: ${serviceTitle} — Acharya Rekhaa`,
          html: userHtml,
        },
        'appointment-user'
      )
    );
  }

  return Promise.allSettled(tasks);
};
