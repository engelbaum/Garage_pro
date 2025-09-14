const { body, param } = require('express-validator');

const saleCreateValidator = [
  body('carId').isMongoId(),
  body('customerName').isString().notEmpty(),
  body('customerPhone').optional().isString(),
  body('price').isNumeric()
];

const saleIdParam = [ param('id').isMongoId() ];

module.exports = { saleCreateValidator, saleIdParam };
