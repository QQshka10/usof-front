const db = require('../databases/db');

const createTutorial = (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Доступ заборонено' });
  }

  const { title, url, description } = req.body;

  if (!title || !url) {
    return res.status(400).json({ message: 'Назва і посилання обов\'язкові' });
  }

  const query = `INSERT INTO tutorials (title, url, description) VALUES (?, ?, ?)`;

  db.query(query, [title, url, description || null], (err, result) => {
    if (err) return res.status(500).json({ message: 'Помилка при додаванні уроку' });
    res.status(201).json({ message: 'Урок додано', tutorialId: result.insertId });
  });
};

const getTutorials = (req, res) => {
  const query = `SELECT id, title, url, description, created_at FROM tutorials ORDER BY created_at DESC`;

  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ message: 'Помилка при отриманні уроків' });
    res.json(results);
  });
};

const deleteTutorial = (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Доступ заборонено' });
  }

  const { id } = req.params;

  const query = `DELETE FROM tutorials WHERE id = ?`;

  db.query(query, [id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Помилка при видаленні уроку' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Урок не знайдено' });

    res.json({ message: 'Урок видалено' });
  });
};

module.exports = { createTutorial, getTutorials, deleteTutorial };
