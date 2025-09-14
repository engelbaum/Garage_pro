const { body, param, query } = require('express-validator');

const repairCreateValidator = [
  body('customerName').isString().notEmpty(),
  body('description').isString().notEmpty(),
  body('status').optional().isIn(['open','in_progress','done','delivered'])
];

const repairIdParam = [ param('id').isMongoId() ];

module.exports = { repairCreateValidator, repairIdParam };
