const express = require('express');
const asyncHandler = require('express-async-handler');
const path = require('path');
const multer = require('multer');
const Car = require('../models/Car');
const auth = require('../middleware/auth');
const { carCreateValidator, carIdParam } = require('../validators/carValidators');
const { handleValidation } = require('../validators');

const router = express.Router();

// Multer setup for this router
const UPLOAD_ROOT = path.join(process.cwd(), 'uploads');
const CAR_UPLOADS = path.join(UPLOAD_ROOT, 'cars');
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, CAR_UPLOADS),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/\s+/g, '_');
    cb(null, `${base}-${Date.now()}${ext}`);
  }
});
const upload = multer({ storage });

router.get('/', asyncHandler(async (req, res) => {
  const { status, q } = req.query;
  const where = {};
  if (status) where.status = status;
  if (q) where.$or = [
    { make: new RegExp(q, 'i') },
    { model: new RegExp(q, 'i') },
    { vin: new RegExp(q, 'i') }
  ];
  const cars = await Car.find(where).sort({ createdAt: -1 });
  res.json(cars);
}));

router.get('/:id', carIdParam, handleValidation, asyncHandler(async (req, res) => {
  const car = await Car.findById(req.params.id);
  if (!car) return res.status(404).json({ error: 'Voiture introuvable' });
  res.json(car);
}));

router.post('/', auth, carCreateValidator, handleValidation, asyncHandler(async (req, res) => {
  const car = await Car.create(req.body);
  res.status(201).json(car);
}));

router.put('/:id', auth, carIdParam, handleValidation, asyncHandler(async (req, res) => {
  const car = await Car.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!car) return res.status(404).json({ error: 'Voiture introuvable' });
  res.json(car);
}));

router.delete('/:id', auth, carIdParam, handleValidation, asyncHandler(async (req, res) => {
  const car = await Car.findByIdAndDelete(req.params.id);
  if (!car) return res.status(404).json({ error: 'Voiture introuvable' });
  res.json({ ok: true });
}));

router.post('/:id/photos', auth, carIdParam, handleValidation, upload.array('photos', 10), asyncHandler(async (req, res) => {
  const car = await Car.findById(req.params.id);
  if (!car) return res.status(404).json({ error: 'Voiture introuvable' });
  const files = (req.files || []).map(f => `/uploads/cars/${path.basename(f.path)}`);
  car.photos = [ ...(car.photos || []), ...files ];
  await car.save();
  res.status(201).json({ photos: car.photos });
}));

module.exports = router;
