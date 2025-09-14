const mongoose = require('mongoose');

const repairSchema = new mongoose.Schema({
  customerName: { type: String, required: true },
  phone: { type: String },
  vehicle: { make: String, model: String, plate: String, mileageIn: Number },
  description: { type: String, required: true },
  status: { type: String, enum: ['open', 'in_progress', 'done', 'delivered'], default: 'open' },
  costEstimate: { type: Number, default: 0 },
  workDone: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('RepairOrder', repairSchema);
