const express = require('express');
const asyncHandler = require('express-async-handler');
const Sale = require('../models/Sale');
const Car = require('../models/Car');
const auth = require('../middleware/auth');
const { saleCreateValidator, saleIdParam } = require('../validators/saleValidators');
const { handleValidation } = require('../validators');
const { buildInvoice } = require('../services/invoiceService');

const router = express.Router();

router.get('/', auth, asyncHandler(async (req, res) => {
  const sales = await Sale.find().populate('car').sort({ createdAt: -1 });
  res.json(sales);
}));

router.post('/', auth, saleCreateValidator, handleValidation, asyncHandler(async (req, res) => {
  const { carId, customerName, customerPhone, price } = req.body;
  const car = await Car.findById(carId);
  if (!car) return res.status(404).json({ error: 'Voiture introuvable' });
  if (car.status === 'sold') return res.status(409).json({ error: 'Déjà vendue' });

  const sale = await Sale.create({ car: car._id, customerName, customerPhone, price });
  car.status = 'sold'; car.soldPrice = price; car.soldAt = sale.date;
  await car.save();
  const publicUrl = process.env.PUBLIC_URL || 'http://localhost:4000';
  res.status(201).json({ sale, invoiceUrl: `${publicUrl}/api/sales/${sale._id}/invoice.pdf` });
}));

router.get('/:id/invoice.pdf', auth, saleIdParam, handleValidation, asyncHandler(async (req, res) => {
  const sale = await Sale.findById(req.params.id).populate('car');
  if (!sale) return res.status(404).json({ error: 'Vente introuvable' });
  buildInvoice(res, sale);
}));

module.exports = router;
