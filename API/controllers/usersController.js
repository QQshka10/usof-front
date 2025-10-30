const db = require('../databases/db');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');


const getAllUsers = (req, res) => {
  const query = 'SELECT id, login, full_name, email, role FROM users';
  db.query(query, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Помилка при отриманні користувачів' });
    }
    res.json(results);
  });
};

const createUser = async (req, res) => {
  const { login, password, full_name, email, role } = req.body;

  if (!login || !password || !email) {
    return res.status(400).json({ message: 'Логін, email і пароль обов\'язкові' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const query = `
      INSERT INTO users (login, password, full_name, email, role)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.query(query, [login, hashedPassword, full_name || null, email, role || 'user'], (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Помилка при створенні користувача' });
      }
      res.status(201).json({ message: 'Користувача створено', userId: result.insertId });
    });
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

const updateUser = (req, res) => {
  const { id } = req.params;
  const { login, full_name, email, role } = req.body;

  if (req.user.role !== 'admin' && req.user.id != id) {
    return res.status(403).json({ message: 'Немає прав для зміни' });
  }

  let fields = [];
  let values = [];

  if (login) {
    fields.push('login = ?');
    values.push(login);
  }
  if (full_name) {
    fields.push('full_name = ?');
    values.push(full_name);
  }
  if (email) {
    fields.push('email = ?');
    values.push(email);
  }
  if (role && req.user.role === 'admin') {
    fields.push('role = ?');
    values.push(role);
  }

  if (fields.length === 0) {
    return res.status(400).json({ message: 'Немає даних для оновлення' });
  }

  values.push(id);

  const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;

  db.query(query, values, (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Помилка при оновленні' });
    }
    res.json({ message: 'Користувача оновлено' });
  });
};

function ensureUploadsDir(dirName = 'uploads') {
    const dir = path.join(__dirname, '..', dirName); 
    
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`Папка для загрузок '${dirName}' была создана.`);
    } else {
        console.log(`Папка для загрузок '${dirName}' уже существует.`);
    }
    
    return dir;
}

const uploadAvatar = (req, res) => {
  console.log(`\n\nfilename - ${req.file.filename}\n\n`)
  if (!req.file) {
    return res.status(400).json({ message: 'Файл не завантажено' });
  }

  const avatarPath = `uploads/${req.file.filename}`;

  const query = 'UPDATE users SET avatar = ? WHERE id = ?';
  db.query(query, [avatarPath, req.user.id], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Помилка при збереженні аватара' });
    }
    res.json({ message: 'Аватар оновлено', avatar: avatarPath });
  });
};

const deleteUser = (req, res) => {
  const userId = parseInt(req.params.id, 10);

  if (req.user.role !== 'admin' && req.user.id !== userId) {
    return res.status(403).json({ message: 'Немає доступу для видалення' });
  }

  const query = 'DELETE FROM users WHERE id = ?';
  db.query(query, [userId], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Помилка при видаленні користувача' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Користувача не знайдено' });
    }
    res.json({ message: 'Користувача видалено' });
  });
};

const getUserById = (req, res) => {
  const userId = parseInt(req.params.id, 10);

  const query = 'SELECT id, login, full_name, email, role, created_at FROM users WHERE id = ?';
  db.query(query, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Користувача не знайдено' });

    res.json(results[0]);
  });
};

const getUserPosts = async (req, res) => {
  try {
    const userId = req.params.id;
    
    const query = `
      SELECT 
        p.id,
        p.title,
        p.content, 
        p.status,
        p.created_at,
        p.locked,
        COUNT(DISTINCT l.id) as likes_count,
        COUNT(DISTINCT c.id) as comments_count
      FROM posts p 
      LEFT JOIN likes l ON l.post_id = p.id AND l.type = 'like'
      LEFT JOIN comments c ON c.post_id = p.id
      WHERE p.author_id = ? 
      GROUP BY p.id, p.title, p.content, p.status, p.created_at, p.locked
      ORDER BY p.created_at DESC
    `;
    
    db.query(query, [userId], (err, results) => {
      if (err) return res.status(500).json({ message: err.message });
      res.json(results);
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getAllUsers, createUser, updateUser, uploadAvatar, deleteUser, getUserById, ensureUploadsDir, getUserPosts };
