const db = require('../databases/db');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const register = async (req, res) => {
  const { login, password, full_name, email, role } = req.body;
  if (!login || !password || !email) {
    return res.status(400).json({ error: 'Заповніть всі обов\'язкові поля' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const query = `
      INSERT INTO users (login, password, full_name, email, role)
      VALUES (?, ?, ?, ?, ?)
    `;
    db.query(query, [login, hashedPassword, full_name, email, role || 'user'], (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Помилка при створенні користувача' });
      }
      res.status(201).json({ message: 'Користувач зареєстрований', userId: result.insertId });
    });
  } catch (err) {
    res.status(500).json({ error: 'Помилка хешування пароля' });
  }
};

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'your_mail@gmail.com',
    pass: 'your password'
  }
});

async function sendEmail(to, subject, text) {
  try {
    const info = await transporter.sendMail({
      from: 'your_mail@gmail.com',
      to,
      subject,
      text
    });

    console.log('Email надіслано:', info.response);
  } catch (err) {
    console.error('Помилка при відправці:', err);
  }
}

const requestPasswordReset = (req, res) => {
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

        const resetLink = `https://site/reset-password?token=${token}`;
        sendEmail(email, 'Скидання пароля', `Перейдіть за посиланням для скидання пароля: ${resetLink}`);

        res.json({ message: 'Посилання для скидання пароля надіслано на пошту' });
      }
    );
  });
};

const confirmPasswordReset = (req, res) => {
  const token = req.params.confirm_token;
  const { newPassword } = req.body;
  if (!token || !newPassword) return res.status(400).json({ message: 'Токен та новий пароль обов\'язкові' });

  db.query(
    'SELECT user_id, created_at FROM password_reset_tokens WHERE token = ?',
    [token],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Помилка бази даних' });
      if (results.length === 0) return res.status(404).json({ message: 'Невірний токен' });

      const { user_id, created_at } = results[0];
      const tokenAge = (new Date() - new Date(created_at)) / 1000 / 60;
      if (tokenAge > 60) return res.status(400).json({ message: 'Токен минув' });

      bcrypt.hash(newPassword, 10, (err, hashed) => {
        if (err) return res.status(500).json({ message: 'Помилка при хешуванні пароля' });

        db.query('UPDATE users SET password = ? WHERE id = ?', [hashed, user_id], (err) => {
          if (err) return res.status(500).json({ message: 'Помилка при оновленні пароля' });

          db.query('DELETE FROM password_reset_tokens WHERE token = ?', [token], (err) => {
            if (err) console.error(err);
            res.json({ message: 'Пароль успішно змінено' });
          });
        });
      });
    }
  );
};

const sendEmailConfirmation = (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email обов\'язковий' });

  db.query('SELECT id FROM users WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ message: 'Помилка БД' });
    if (results.length === 0) return res.status(404).json({ message: 'Користувача не знайдено' });

    const userId = results[0].id;
    const token = crypto.randomBytes(32).toString('hex');

    db.query(
      'INSERT INTO password_reset_tokens (user_id, token, type) VALUES (?, ?, ?)',
      [userId, token, 'email_confirm'],
      (err) => {
        if (err) return res.status(500).json({ message: 'Помилка при збереженні токена' });

        const confirmLink = `https://site/confirm-email?token=${token}`;
        sendEmail(email, 'Підтвердження Email', `Перейдіть за посиланням для підтвердження: ${confirmLink}`);

        res.json({ message: 'Посилання для підтвердження email надіслано' });
      }
    );
  });
};

const confirmEmail = (req, res) => {
  const { token } = req.query;
  if (!token) return res.status(400).json({ message: 'Токен обов\'язковий' });

  db.query(
    'SELECT user_id, created_at FROM password_reset_tokens WHERE token = ? AND type = ?',
    [token, 'email_confirm'],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Помилка БД' });
      if (results.length === 0) return res.status(404).json({ message: 'Невірний токен' });

      const { user_id } = results[0];

      db.query('UPDATE users SET email_confirmed = TRUE WHERE id = ?', [user_id], (err) => {
        if (err) return res.status(500).json({ message: 'Помилка при підтвердженні email' });

        db.query('DELETE FROM password_reset_tokens WHERE token = ?', [token], (err) => {
          if (err) console.error(err);
          res.json({ message: 'Email успішно підтверджено' });
        });
      });
    }
  );
};

module.exports = { register, requestPasswordReset, confirmPasswordReset, sendEmailConfirmation, confirmEmail };
