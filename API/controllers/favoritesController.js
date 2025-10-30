const db = require('../databases/db');

const addFavorite = (req, res) => {
  const userId = req.user.id;
  const postId = parseInt(req.params.id, 10);

  const query = `INSERT INTO favorites (user_id, post_id) VALUES (?, ?)`;

  db.query(query, [userId, postId], (err) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ message: 'Пост вже в обраному' });
      }
      return res.status(500).json({ message: 'Помилка при додаванні в обране' });
    }
    res.json({ message: 'Пост додано в обране' });
  });
};

const removeFavorite = (req, res) => {
  const userId = req.user.id;
  const postId = parseInt(req.params.id, 10);

  const query = `DELETE FROM favorites WHERE user_id = ? AND post_id = ?`;

  db.query(query, [userId, postId], (err, result) => {
    if (err) return res.status(500).json({ message: 'Помилка при видаленні з обраного' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Поста немає в обраному' });

    res.json({ message: 'Пост видалено з обраного' });
  });
};

const getUserFavorites = (req, res) => {
  const userId = parseInt(req.params.id, 10);

  const query = `
    SELECT p.id, p.title, p.content, p.created_at, u.login AS author
    FROM favorites f
    JOIN posts p ON f.post_id = p.id
    JOIN users u ON p.author_id = u.id
    WHERE f.user_id = ?
    ORDER BY f.created_at DESC
  `;

  db.query(query, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: 'Помилка при отриманні обраних постів' });
    res.json(results);
  });
};

module.exports = { addFavorite, removeFavorite, getUserFavorites };
