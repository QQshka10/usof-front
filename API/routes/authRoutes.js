const express = require('express');
const router = express.Router();

const { register, requestPasswordReset, confirmPasswordReset, sendEmailConfirmation, confirmEmail } = require('../controllers/authController');
const login = require('../controllers/loginController').login;

const auth = require('../middlewares/auth');

router.get('/protected', auth, (req, res) => {
  res.json({ message: `Привіт, ${req.user.email}, твоя роль: ${req.user.role}` });
});

router.post('/register', register);
router.post('/login', login);

router.post('/logout', (req, res) => {
  res.json({ message: 'Вихід виконано' });
});

router.post('/password-reset', requestPasswordReset);

router.post('/password-reset/:confirm_token', confirmPasswordReset);

router.post('/send-email-confirmation', sendEmailConfirmation);
router.get('/confirm-email', confirmEmail);

module.exports = router;
