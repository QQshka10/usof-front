const db = require('../databases/db');

const createCategory = (req, res) => {
  const { title, description } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'Назва категорії обов\'язкова' });
  }

  const query = 'INSERT INTO categories (title, description) VALUES (?, ?)';
  db.query(query, [title, description], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Помилка при створенні категорії' });
    }

    res.status(201).json({
      message: 'Категорія створена',
      categoryId: result.insertId,
      title,
      description
    });
  });
};

const getAllCategories = (req, res) => {
  const query = 'SELECT id, title, description FROM categories';

  db.query(query, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Помилка при отриманні категорій' });
    }

    res.json(results);
  });
};

const getCategoryById = (req, res) => {
  const categoryId = parseInt(req.params.id, 10);

  const query = 'SELECT id, title, description FROM categories WHERE id = ?';
  db.query(query, [categoryId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Помилка при отриманні категорії' });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: 'Категорію не знайдено' });
    }

    res.json(results[0]);
  });
};

const updateCategory = (req, res) => {
  const categoryId = parseInt(req.params.id, 10);
  const { title, description } = req.body;

  const query = `
    UPDATE categories
    SET title = ?, description = ?
    WHERE id = ?
  `;
  db.query(query, [title, description, categoryId], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Помилка при оновленні категорії' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Категорію не знайдено' });
    }

    res.json({ message: 'Категорія оновлена', id: categoryId, title, description });
  });
};

const deleteCategory = (req, res) => {
  const categoryId = parseInt(req.params.id, 10);

  const query = `DELETE FROM categories WHERE id = ?`;
  db.query(query, [categoryId], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Помилка при видаленні категорії' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Категорію не знайдено' });
    }

    res.json({ message: 'Категорія видалена', id: categoryId });
  });
};

module.exports = { createCategory, getAllCategories, getCategoryById, updateCategory, deleteCategory };
