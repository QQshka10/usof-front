const db = require('../databases/db');

const createComment = (req, res) => {
  const postId = req.params.id;
  const userId = req.user.id;
  const { content, parent_id } = req.body; // Добавляем parent_id

  if (!content) {
    return res.status(400).json({ message: 'Текст коментаря обов\'язковий' });
  }

  const checkPostQuery = 'SELECT locked, status FROM posts WHERE id = ?';
  db.query(checkPostQuery, [postId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Помилка при перевірці поста' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Пост не знайдено' });
    }

    const post = results[0];
    if (post.status !== 'active') {
      return res.status(403).json({ message: 'Не можна коментувати неактивний пост' });
    }
    if (post.locked) {
      return res.status(403).json({ message: 'Коментарі до цього поста закриті' });
    }

    // Если указан parent_id, проверяем существование родительского комментария
    if (parent_id) {
      const checkParentQuery = 'SELECT id FROM comments WHERE id = ? AND post_id = ?';
      db.query(checkParentQuery, [parent_id, postId], (err, parentResults) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: 'Помилка при перевірці батьківського коментаря' });
        }
        if (parentResults.length === 0) {
          return res.status(404).json({ message: 'Батьківський коментар не знайдено' });
        }
        
        createCommentWithParent();
      });
    } else {
      createCommentWithParent();
    }

    function createCommentWithParent() {
      const insertQuery = `
        INSERT INTO comments (post_id, author_id, content, status, parent_id)
        VALUES (?, ?, ?, 'active', ?)
      `;
      db.query(insertQuery, [postId, userId, content, parent_id || null], (err, result) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: 'Помилка при створенні коментаря' });
        }
        
        // Получаем созданный комментарий с информацией о пользователе
        const selectQuery = `
          SELECT 
            c.id, c.content, c.status, c.created_at, c.parent_id,
            u.id AS userId, u.login AS userLogin
          FROM comments c
          JOIN users u ON c.author_id = u.id
          WHERE c.id = ?
        `;
        
        db.query(selectQuery, [result.insertId], (err, commentResults) => {
          if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Помилка при отриманні коментаря' });
          }
          
          res.status(201).json({
            message: 'Коментар створено',
            comment: commentResults[0]
          });
        });
      });
    }
  });
};

const getCommentsByPost = (req, res) => {
  const postId = req.params.id;
  const { sort = 'likes_asc' } = req.query;

  let orderClause = 'ORDER BY likes_count ASC, c.created_at ASC';
  
  switch (sort) {
    case 'likes_desc':
      orderClause = 'ORDER BY likes_count DESC, c.created_at ASC';
      break;
    case 'date_asc':
      orderClause = 'ORDER BY c.created_at ASC';
      break;
    case 'date_desc':
      orderClause = 'ORDER BY c.created_at DESC';
      break;
    case 'likes_asc':
    default:
      orderClause = 'ORDER BY likes_count ASC, c.created_at ASC';
  }

  // 1. Сначала получаем ВСЕ комментарии к посту
  const allCommentsQuery = `
    SELECT 
      c.id, 
      c.content, 
      c.status, 
      c.created_at, 
      c.parent_id,
      u.id AS userId, 
      u.login AS userLogin,
      COUNT(DISTINCT l.id) AS likes_count
    FROM comments c
    JOIN users u ON c.author_id = u.id
    LEFT JOIN likes l ON l.comment_id = c.id AND l.type = 'like'
    WHERE c.post_id = ?
    GROUP BY c.id, c.content, c.status, c.created_at, c.parent_id, u.id, u.login
  `;

  db.query(allCommentsQuery, [postId], (err, allComments) => {
    if (err) return res.status(500).json({ message: err.message });
    
    if (allComments.length === 0) {
      return res.json([]);
    }

    // 2. Отделяем корневые комментарии от ответов
    const rootComments = allComments.filter(comment => !comment.parent_id);
    const replies = allComments.filter(comment => comment.parent_id);

    // 3. Сортируем ТОЛЬКО корневые комментарии
    const sortedRootComments = rootComments.sort((a, b) => {
      switch (sort) {
        case 'likes_desc':
          return (b.likes_count || 0) - (a.likes_count || 0);
        case 'likes_asc':
          return (a.likes_count || 0) - (b.likes_count || 0);
        case 'date_desc':
          return new Date(b.created_at) - new Date(a.created_at);
        case 'date_asc':
          return new Date(a.created_at) - new Date(b.created_at);
        default:
          return 0;
      }
    });

    // 4. Сортируем ответы по дате (старые сверху)
    const sortedReplies = replies.sort((a, b) => 
      new Date(a.created_at) - new Date(b.created_at)
    );

    // 5. Строим дерево
    const commentsMap = new Map();
    
    // Добавляем корневые комментарии
    sortedRootComments.forEach(comment => {
      commentsMap.set(comment.id, { ...comment, replies: [] });
    });

    // Добавляем ответы к родителям
    sortedReplies.forEach(reply => {
      if (commentsMap.has(reply.parent_id)) {
        commentsMap.get(reply.parent_id).replies.push(reply);
      }
    });

    // 6. Возвращаем отсортированные корневые комментарии с ответами
    const result = Array.from(commentsMap.values());
    res.json(result);
  });
};

const updateComment = (req, res) => {
  const commentId = req.params.id;
  const user = req.user;
  const { status, content } = req.body;

  const querySelect = 'SELECT * FROM comments WHERE id = ?';
  db.query(querySelect, [commentId], (err, results) => {
    if (err) return res.status(500).json({ message: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Коментар не знайдено' });

    const comment = results[0];
    const isAdmin = user.role === 'admin';
    const isAuthor = comment.author_id === user.id;
    const createdAt = new Date(comment.created_at);
    const now = new Date();
    const tenMinutes = 10 * 60 * 1000;

    if (!isAdmin && !(isAuthor && now - createdAt <= tenMinutes)) {
      return res.status(403).json({ message: 'Немає доступу' });
    }

    let fields = [];
    let values = [];

    if (isAdmin) {
      if (status && ['active','inactive'].includes(status)) {
        fields.push('status = ?');
        values.push(status);
      } else {
        return res.status(400).json({ message: 'Адмін може змінювати тільки статус (active/inactive)' });
      }
    }

    if (isAuthor && now - createdAt <= tenMinutes) {
      if (content) {
        fields.push('content = ?');
        values.push(content);
      }
    }

    if (fields.length === 0) {
      return res.status(400).json({ message: 'Немає що оновлювати' });
    }

    values.push(commentId);
    const queryUpdate = `UPDATE comments SET ${fields.join(', ')} WHERE id = ?`;

    db.query(queryUpdate, values, (err2) => {
      if (err2) return res.status(500).json({ message: err2.message });
      res.json({ message: 'Коментар оновлено' });
    });
  });
};

const deleteComment = (req, res) => {
  const commentId = req.params.id;
  const userId = req.user.id;
  const userRole = req.user.role;

  const queryCheck = 'SELECT author_id FROM comments WHERE id = ?';
  db.query(queryCheck, [commentId], (err, results) => {
    if (err) return res.status(500).json({ message: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Коментар не знайдено' });

    const authorId = results[0].author_id;

    if (userRole !== 'admin' && authorId !== userId) {
      return res.status(403).json({ message: 'Немає доступу' });
    }

    const queryDelete = 'DELETE FROM comments WHERE id = ?';
    db.query(queryDelete, [commentId], (err) => {
      if (err) return res.status(500).json({ message: err.message });
      res.json({ message: 'Коментар видалено' });
    });
  });
};

const changeStatus = (req, res) => {
  const commentId = parseInt(req.params.id, 10);
  const { status } = req.body;

  if (!['active', 'inactive'].includes(status)) {
    return res.status(400).json({ message: 'Некоректний статус' });
  }

  const query = 'UPDATE comments SET status = ? WHERE id = ?';
  db.query(query, [status, commentId], (err, result) => {
    if (err) return res.status(500).json({ message: 'Помилка при зміні статусу' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Коментар не знайдено' });

    res.json({ message: `Статус коментаря оновлено на ${status}` });
  });
};

const getUserComments = async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    
    const query = `
      SELECT c.*, p.title as post_title, p.id as post_id
      FROM comments c
      JOIN posts p ON c.post_id = p.id
      WHERE c.author_id = ?
      ORDER BY c.created_at DESC
    `;
    
    db.query(query, [userId], (err, results) => {
      if (err) return res.status(500).json({ message: err.message });
      res.json(results);
    });
    
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createComment, getCommentsByPost, updateComment, deleteComment, changeStatus, getUserComments };
