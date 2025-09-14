const express = require('express');
const asyncHandler = require('express-async-handler');
const RepairOrder = require('../models/RepairOrder');
const auth = require('../middleware/auth');
const { repairCreateValidator, repairIdParam } = require('../validators/repairValidators');
const { handleValidation } = require('../validators');

const router = express.Router();

router.get('/', auth, asyncHandler(async (req, res) => {
  const { status } = req.query;
  const where = {};
  if (status) where.status = status;
  const repairs = await RepairOrder.find(where).sort({ createdAt: -1 });
  res.json(repairs);
}));

router.post('/', auth, repairCreateValidator, handleValidation, asyncHandler(async (req, res) => {
  const ro = await RepairOrder.create(req.body);
  res.status(201).json(ro);
}));

router.patch('/:id', auth, repairIdParam, handleValidation, asyncHandler(async (req, res) => {
  const ro = await RepairOrder.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!ro) return res.status(404).json({ error: 'Ordre de réparation introuvable' });
  res.json(ro);
}));

module.exports = router;
