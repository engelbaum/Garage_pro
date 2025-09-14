const { body } = require('express-validator');

const registerValidator = [
  body('name').isString().isLength({ min: 2 }).withMessage('Nom requis'),
  body('email').isEmail().withMessage('Email invalide'),
  body('password').isLength({ min: 6 }).withMessage('Mot de passe trop court')
];

const loginValidator = [
  body('email').isEmail().withMessage('Email invalide'),
  body('password').isLength({ min: 1 }).withMessage('Mot de passe requis')
];

module.exports = { registerValidator, loginValidator };
