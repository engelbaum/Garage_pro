const express = require('express');
const router = express.Router();

router.use('/health', require('./health'));
router.use('/auth', require('./auth'));
router.use('/cars', require('./cars'));
router.use('/repairs', require('./repairs'));
router.use('/sales', require('./sales'));

module.exports = router;
