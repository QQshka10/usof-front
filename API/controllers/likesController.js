const db = require('../databases/db');

const updateUserRating = (userId) => {
  const sqlPosts = `
    SELECT SUM(CASE WHEN type='like' THEN 1 ELSE -1 END) as rating
    FROM likes
    JOIN posts ON likes.post_id = posts.id
    WHERE posts.author_id = ?
  `;

  const sqlComments = `
    SELECT SUM(CASE WHEN type='like' THEN 1 ELSE -1 END) as rating
    FROM likes
    JOIN comments ON likes.comment_id = comments.id
    WHERE comments.author_id = ?
  `;

  db.query(sqlPosts, [userId], (err, postResults) => {
    if (err) return console.error(err);
    const postRating = postResults[0].rating || 0;

    db.query(sqlComments, [userId], (err, commentResults) => {
      if (err) return console.error(err);
      const commentRating = commentResults[0].rating || 0;

      const totalRating = postRating + commentRating;

      db.query('UPDATE users SET rating = ? WHERE id = ?', [totalRating, userId], (err) => {
        if (err) console.error('Помилка оновлення рейтингу:', err);
      });
    });
  });
};

const likePost = (req, res) => {
  const postId = parseInt(req.params.id, 10);
  const userId = req.user.id;
  const { type } = req.body;

  if (!['like', 'dislike'].includes(type)) {
    return res.status(400).json({ message: 'Тип повинен бути "like" або "dislike"' });
  }

  const query = `
    INSERT INTO likes (author_id, post_id, type)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE type = VALUES(type)
  `;

  db.query(query, [userId, postId, type], (err) => {
    if (err) return res.status(500).json({ message: 'Помилка при встановленні лайка' });

    db.query('SELECT author_id FROM posts WHERE id = ?', [postId], (err, results) => {
      if (!err && results.length > 0) updateUserRating(results[0].author_id);
      res.json({ message: 'Лайк/дизлайк встановлено', postId, userId, type });
    });
  });
};

const getPostLikes = (req, res) => {
  const postId = req.params.id;

  const query = `
    SELECT l.author_id AS user_id, u.login, l.type
    FROM likes l
    JOIN users u ON l.author_id = u.id
    WHERE l.post_id = ?
  `;

  db.query(query, [postId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Помилка при отриманні лайків' });
    }

    res.json(results);
  });
};

const removeLikePost = (req, res) => {
  const postId = parseInt(req.params.id, 10);
  const userId = req.user.id;

  const query = 'DELETE FROM likes WHERE post_id = ? AND author_id = ?';
  db.query(query, [postId, userId], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Помилка при видаленні лайка' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Лайк не знайдено' });
    }
    res.json({ message: 'Лайк видалено', postId, userId });
  });
};

const likeComment = (req, res) => {
  const commentId = parseInt(req.params.id, 10);
  const userId = req.user.id;
  const { type } = req.body;
  if (!['like','dislike'].includes(type)) return res.status(400).json({ message: 'Тип повинен бути like або dislike' });

  const query = `
    INSERT INTO likes (author_id, comment_id, type)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE type = VALUES(type)
  `;

  db.query(query, [userId, commentId, type], (err) => {
    if (err) return res.status(500).json({ message: 'Помилка при встановленні лайка' });

    db.query('SELECT author_id FROM comments WHERE id = ?', [commentId], (err, results) => {
      if (!err && results.length > 0) updateUserRating(results[0].author_id);
      res.json({ message: 'Лайк/дизлайк встановлено (comment)', commentId, userId, type });
    });
  });
};

const getCommentLikes = (req, res) => {
  const commentId = parseInt(req.params.id, 10);
  const query = `
    SELECT l.author_id AS user_id, u.login, l.type
    FROM likes l
    JOIN users u ON l.author_id = u.id
    WHERE l.comment_id = ?
  `;
  db.query(query, [commentId], (err, results) => {
    if (err) return res.status(500).json({ message: 'Помилка при отриманні лайків' });
    res.json(results);
  });
};

const removeLikeComment = (req, res) => {
  const commentId = parseInt(req.params.id, 10);
  const userId = req.user.id;
  const query = 'DELETE FROM likes WHERE comment_id = ? AND author_id = ?';
  db.query(query, [commentId, userId], (err, result) => {
    if (err) return res.status(500).json({ message: 'Помилка при видаленні лайка' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Лайк не знайдено' });
    res.json({ message: 'Лайк видалено (comment)', commentId, userId });
  });
};

module.exports = {
  likePost, getPostLikes, removeLikePost, likeComment, getCommentLikes, removeLikeComment
};
