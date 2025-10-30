const db = require('./db');

const createCategoriesTable = `
  CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) UNIQUE NOT NULL,
    description TEXT
  )
`;

db.query(createCategoriesTable, err => {if (err) console.error(err);});

module.exports = db;
