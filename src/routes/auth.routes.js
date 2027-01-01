const express = require('express');
const Joi = require('joi');
const { rateLimit } = require('express-rate-limit');
const { register, login } = require('../controllers/auth.controller');
const { validate } = require('../middleware/validate');

const router = express.Router();
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Try again later.' }
});

const credentialsSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().max(254).required(),
  password: Joi.string().min(1).max(72).required()
}).unknown(false);

const registrationSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().max(254).required(),
  password: Joi.string().min(12).max(72).required()
}).unknown(false);

router.post('/register', authRateLimit, validate({ body: registrationSchema }), register);
router.post('/login', authRateLimit, validate({ body: credentialsSchema }), login);

module.exports = router;
