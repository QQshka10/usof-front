const bcrypt = require('bcrypt');
const db = require('./db');


// --- Users ---
const users = [
  { login: 'user1', password: 'pass1', full_name: 'User One', email: 'user1@example.com', role: 'user', email_confirmed: true },
  { login: 'user2', password: 'pass2', full_name: 'User Two', email: 'user2@example.com', role: 'user', email_confirmed: true },
  { login: 'user3', password: 'pass3', full_name: 'User Three', email: 'user3@example.com', role: 'user', email_confirmed: true },
  { login: 'admin1', password: 'adminpass', full_name: 'Admin One', email: 'admin1@example.com', role: 'admin', email_confirmed: true },
  { login: 'admin2', password: 'adminpass', full_name: 'Admin Two', email: 'admin2@example.com', role: 'admin', email_confirmed: true },
];

users.forEach(async u => {
  const hashedPassword = await bcrypt.hash(u.password, 10); // соль автоматически генерируется
  const query = 'INSERT IGNORE INTO users (login, password, full_name, email, role, email_confirmed) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(query, [u.login, hashedPassword, u.full_name, u.email, u.role, u.email_confirmed], err => { if (err) console.error(err); });
});

// --- Categories ---
const insertCategories = `
  INSERT IGNORE INTO categories (title, description) VALUES
  ('JavaScript', 'JS category'),
  ('Node.js', 'Node.js category'),
  ('MySQL', 'Database category'),
  ('Express', 'Express framework'),
  ('Backend', 'Backend development')
`;
db.query(insertCategories, err => {if (err) console.error(err);});

// --- Posts ---
const insertPosts = `
  INSERT IGNORE INTO posts (author_id, title, content, status) VALUES
  (1, 'Post 1', 'Content 1', 'active'),
  (2, 'Post 2', 'Content 2', 'active'),
  (3, 'Post 3', 'Content 3', 'inactive'),
  (1, 'Post 4', 'Content 4', 'active'),
  (2, 'Post 5', 'Content 5', 'active')
`;
db.query(insertPosts, err => {if (err) console.error(err);});

// --- Comments ---
const insertComments = `
  INSERT IGNORE INTO comments (post_id, author_id, content, status) VALUES
  (6, 2, 'Comment 1', 'active'),
  (7, 3, 'Comment 2', 'active'),
  (8, 1, 'Comment 3', 'inactive'),
  (9, 2, 'Comment 4', 'active'),
  (9, 3, 'Comment 5', 'active')
`;
db.query(insertComments, err => {if (err) console.error(err);});

// --- Likes ---
const insertLikes = `
  INSERT IGNORE INTO likes (author_id, post_id, comment_id, type) VALUES
  (1, 1, NULL, 'like'),
  (2, 1, NULL, 'like'),
  (3, 2, NULL, 'dislike'),
  (1, NULL, 1, 'like'),
  (2, NULL, 2, 'like')
`;
db.query(insertLikes, err => {if (err) console.error(err);});

module.exports = db;
