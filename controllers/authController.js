/*const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { sendMail } = require('../utils/mailer');
const { generateNumericCode } = require('../utils/otp');


exports.forgotPassword = async (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: "Email requis" });

  const user = await User.findOne({ email: email.toLowerCase() });
  // Par sécurité: on renvoie toujours OK, même si inconnu
  if (!user) return res.json({ message: "Si l'email existe, un lien a été envoyé." });

  // Génère un token aléatoire
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 1000 * 60 * 15); // 15 min
  await user.save();

  const resetUrl = `${process.env.APP_URL}/reset.html?token=${rawToken}&email=${encodeURIComponent(user.email)}`;

  const html = `
    <div style="font-family:Segoe UI,Roboto,Arial,sans-serif">
      <h2>Réinitialisation du mot de passe</h2>
      <p>Bonjour,</p>
      <p>Vous avez demandé la réinitialisation de votre mot de passe. Cliquez sur le bouton ci-dessous :</p>
      <p><a href="${resetUrl}" style="display:inline-block;background:#d4001a;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Réinitialiser</a></p>
      <p>Ou copiez ce lien dans votre navigateur :</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p><small>Ce lien expire dans 15 minutes. Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.</small></p>
    </div>
  `;

  try {
    await sendMail({
      to: user.email,
      subject: "Garage Pro — Réinitialisation du mot de passe",
      html,
      text: `Réinitialise ton mot de passe : ${resetUrl}`,
    });
  } catch (e) {
    // En cas d’échec d’envoi, on nettoie le token
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    return res.status(500).json({ error: "Envoi d'e-mail impossible" });
  }

  res.json({ message: "Si l'email existe, un lien a été envoyé." });
};

/*exports.resetPassword = async (req, res) => {
  const { token, email, password } = req.body || {};
  if (!token || !email || !password) {
    return res.status(400).json({ error: "Données manquantes" });
  }
  // Hash le token reçu pour comparer
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    email: email.toLowerCase(),
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() }, // non expiré
  });

  if (!user) return res.status(400).json({ error: "Lien invalide ou expiré" });

  // Met à jour le mot de passe
  const hash = await bcrypt.hash(password, 10);
  user.password = hash;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({ message: "Mot de passe mis à jour. Vous pouvez vous connecter." });
};*/
/*exports.requestResetCode = async (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: "Email requis" });

  const user = await User.findOne({ email: email.toLowerCase() });
  // Réponse neutre si inconnu
  if (!user) return res.json({ message: "Si l'email existe, un code a été envoyé." });

  // Anti-abus (facultatif)
  const now = Date.now();
  if (user.resetCodeExpires && user.resetCodeExpires.getTime() > now && user.resetCodeAttempts >= 5) {
    return res.json({ message: "Si l'email existe, un code a été envoyé." });
  }

  const code = generateNumericCode(6); // ex: "483920"
  user.resetCode = code;                             // (en prod: stocke un hash)
  user.resetCodeExpires = new Date(now + 10 * 60 * 1000); // 10 minutes
  user.resetCodeAttempts = 0;
  await user.save();

  const html = `
    <div style="font-family:Segoe UI,Roboto,Arial,sans-serif">
      <h2>Code de réinitialisation</h2>
      <p>Voici votre code à 6 chiffres :</p>
      <p style="font-size:24px;font-weight:700;letter-spacing:6px">${code}</p>
      <p>Ce code expire dans 10 minutes.</p>
      <p>Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.</p>
    </div>
  `;

  try {
    await sendMail({
      to: user.email,
      subject: "Garage Pro — Code de réinitialisation",
      html,
      text: `Votre code de réinitialisation: ${code} (valide 10 min)`,
    });
  } catch (e) {
    // En cas d'échec d'envoi, on nettoie
    user.resetCode = undefined;
    user.resetCodeExpires = undefined;
    user.resetCodeAttempts = 0;
    await user.save();
    return res.status(500).json({ error: "Envoi d'e-mail impossible" });
  }

  res.json({ message: "Si l'email existe, un code a été envoyé." });
};

exports.resetWithCode = async (req, res) => {
  const { email, code, password } = req.body || {};
  if (!email || !code || !password) return res.status(400).json({ error: "Données manquantes" });

  const user = await User.findOne({ email: email.toLowerCase() });
  // Réponse floue si inconnu
  if (!user) return res.status(400).json({ error: "Code invalide ou expiré" });

  // Vérifs
  const now = Date.now();
  if (!user.resetCode || !user.resetCodeExpires || user.resetCodeExpires.getTime() < now) {
    return res.status(400).json({ error: "Code invalide ou expiré" });
  }
  if (user.resetCodeAttempts >= 5) {
    return res.status(400).json({ error: "Trop d'essais. Redemandez un code." });
  }

  // Compare
  if (String(code).trim() !== String(user.resetCode).trim()) {
    user.resetCodeAttempts = (user.resetCodeAttempts || 0) + 1;
    await user.save();
    return res.status(400).json({ error: "Code invalide" });
  }

  // OK -> change le mot de passe
  const hash = await bcrypt.hash(password, 10);
  user.password = hash;

  // Nettoie les champs reset
  user.resetCode = undefined;
  user.resetCodeExpires = undefined;
  user.resetCodeAttempts = 0;

  await user.save();
  res.json({ message: "Mot de passe changé. Vous pouvez vous connecter." });
};*/
// controllers/authController.js
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const User = require('../models/User');

const MINUTES = 10;

function random6() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// Configure ton transporteur mail (ex: Mailtrap/SMTP)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: String(process.env.SMTP_SECURE).toLowerCase() === 'true',
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});


exports.forgotCode = async (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: "Email requis" });

  const user = await User.findOne({ email });
  // Réponse neutre pour ne pas révéler l’existence du compte
  if (!user) return res.json({ ok: true });

  const code = random6();
  user.resetCode = code;
  user.resetCodeExpires = new Date(Date.now() + MINUTES * 60 * 1000);
  await user.save();

  // envoi email
  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM || 'garage-pro <no-reply@garage-pro.local>',
      to: email,
      subject: `Votre code de réinitialisation (${code})`,
      text: `Voici votre code: ${code}\nIl expire dans ${MINUTES} minutes.`,
      html: `<p>Voici votre code:</p><p style="font-size:22px"><b>${code}</b></p><p>Il expire dans ${MINUTES} minutes.</p>`
    });
  } catch (e) {
    // même réponse neutre (mais log côté serveur)
    console.error("Email error:", e);
  }

  res.json({ ok: true });
};

exports.resetCode = async (req, res) => {
  const { email, code, password } = req.body || {};
  if (!email || !code || !password) {
    return res.status(400).json({ error: "email, code et password requis" });
  }

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ error: "Code invalide" });

  if (!user.resetCode || !user.resetCodeExpires) {
    return res.status(400).json({ error: "Aucun code actif" });
  }

  if (String(user.resetCode) !== String(code)) {
    return res.status(400).json({ error: "Code invalide" });
  }

  if (user.resetCodeExpires.getTime() < Date.now()) {
    return res.status(400).json({ error: "Code expiré" });
  }

  // ✅ HASH du nouveau mot de passe et ÉCRITURE dans passwordHash
  const salt = await bcrypt.genSalt(10);
  user.passwordHash = await bcrypt.hash(password, salt);

  // Nettoyage des champs de reset + horodatage
  user.resetCode = undefined;
  user.resetCodeExpires = undefined;
  user.passwordChangedAt = new Date();

  await user.save();  // 🔒 on utilise .save() (pas findOneAndUpdate)

  res.json({ ok: true, message: "Mot de passe mis à jour" });
};
