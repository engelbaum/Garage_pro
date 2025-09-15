// backend/utils/mailer.js
const nodemailer = require('nodemailer');

const DRIVER = (process.env.MAIL_DRIVER || 'smtp').toLowerCase();

let transporter;

async function createTransporter() {
  if (DRIVER === 'console') {
    // Mode dev: on "envoie" en console
    return {
      sendMail: async (opts) => {
        console.log('--- MAIL (console) ---');
        console.log('TO:', opts.to);
        console.log('SUBJECT:', opts.subject);
        console.log('TEXT:', opts.text);
        console.log('HTML:', opts.html);
        console.log('----------------------');
        return { messageId: 'console-' + Date.now() };
      },
      verify: async () => true
    };
  }

  if (DRIVER === 'ethereal') {
    // Boîte mail de test (https://ethereal.email/)
    const testAccount = await nodemailer.createTestAccount();
    const t = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass },
      connectionTimeout: 6000,
      greetingTimeout: 6000,
      socketTimeout: 10000,
    });
    return t;
  }

  // DRIVER === 'smtp'
  const t = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || 'false') === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 6000,  // ⬅ évite les longues attentes
    greetingTimeout: 6000,
    socketTimeout: 10000,
  });

  return t;
}

async function init() {
  transporter = await createTransporter();
  try {
    await transporter.verify();
    console.log('[Mailer] Transport prêt (driver=%s)', DRIVER);
  } catch (e) {
    console.error('[Mailer] Vérification échouée:', e.message);
  }
}
init().catch(err => console.error('[Mailer] Init error:', err));

async function sendMail({ to, subject, html, text }) {
  if (!transporter) await init();
  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || 'no-reply@garagepro.local',
    to, subject, html, text,
  });
  // Pour Ethereal, donne l’URL de prévisualisation
  if (DRIVER === 'ethereal') {
    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) console.log('[Mailer] Preview URL:', preview);
  }
  return info;
}

module.exports = { sendMail };
