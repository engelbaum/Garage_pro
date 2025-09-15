/*const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type:String, required:true },
  email: { type:String, required:true, unique:true, index:true },
  passwordHash: { type:String, required:true },

  // ===== reset par code (OTP) =====
  resetCode: { type:String, default: null },           // ex: "381204"
  resetCodeExpires: { type: Date, default: null },     // date d’expiration
}, { timestamps:true });

module.exports = mongoose.model('User', userSchema);
*/


// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, index: true },
  passwordHash: { type: String, required: true },

  // reset par code
  resetCode: String,               // on stocke le code en clair (simple) ou hasher si tu veux
  resetCodeExpires: Date,          // Date de péremption
  passwordChangedAt: Date          // (optionnel) pour invalider les anciens JWT si tu utilises ce champ
});

module.exports = mongoose.model('User', userSchema);
