const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { registerUser, loginUser } = require('../controllers/authController');

const router = express.Router();

// At most 10 wrong logins in 15 minutes from the same computer
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again in 15 minutes.' },
});

router.post('/register', registerUser);
router.post('/login', loginLimiter, loginUser);

module.exports = router;