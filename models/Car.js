const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  make: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true },
  mileage: { type: Number, default: 0 },
  price: { type: Number, required: true },
  status: { type: String, enum: ['available', 'sold'], default: 'available' },
  vin: { type: String },
  notes: { type: String },
  photos: [{ type: String }],
  soldPrice: { type: Number },
  soldAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Car', carSchema);
