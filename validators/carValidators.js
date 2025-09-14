const { body, param, query } = require('express-validator');

const carCreateValidator = [
  body('make').isString().notEmpty(),
  body('model').isString().notEmpty(),
  body('year').isInt({ min: 1900 }).toInt(),
  body('price').isNumeric()
];

const carIdParam = [ param('id').isMongoId() ];

module.exports = { carCreateValidator, carIdParam };
