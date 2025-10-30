const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const db = require('../databases/db');
const sendEmail = require('../utils/sendEmail');

router.post('/password-reset', (req, res) => {
  const { email } = req.body;

  if (!email) return res.status(400).json({ message: 'Email обов\'язковий' });

  db.query('SELECT id FROM users WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ message: 'Помилка бази даних' });
    if (results.length === 0) return res.status(404).json({ message: 'Користувача не знайдено' });

    const userId = results[0].id;
    const token = crypto.randomBytes(32).toString('hex');

    db.query(
      'INSERT INTO password_reset_tokens (user_id, token) VALUES (?, ?)',
      [userId, token],
      (err) => {
        if (err) return res.status(500).json({ message: 'Помилка при збереженні токена' });

        const resetLink = `https://frontend-site/reset-password?token=${token}`;
        sendEmail(email, 'Скидання пароля', `Перейдіть за посиланням для скидання пароля: ${resetLink}`);

        res.json({ message: 'Посилання для скидання пароля надіслано на пошту' });
      }
    );
  });
});

module.exports = router;
