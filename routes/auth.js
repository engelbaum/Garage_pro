const express = require('express');
const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { registerValidator, loginValidator } = require('../validators/authValidators');
const { handleValidation } = require('../validators');

const router = express.Router();
const { forgotCode, resetCode } = require('../controllers/authController');

// ...

// routes de réinitialisation par code
router.post('/forgot-code', asyncHandler(forgotCode));
router.post('/reset-code', asyncHandler(resetCode));
function signToken(user) {
  return jwt.sign({ sub: user._id, email: user.email }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
}

router.post('/register', registerValidator, handleValidation, asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ error: 'Email déjà utilisé' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });
  const token = signToken(user);
  res.status(201).json({ user: { id: user._id, name, email }, token });
}));

router.post('/login', loginValidator, handleValidation, asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: 'Identifiants invalides' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Identifiants invalides' });
  const token = signToken(user);
  res.json({ user: { id: user._id, name: user.name, email: user.email }, token });
}));

module.exports = router;
