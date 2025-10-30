const db = require('./db');

use = `USE usof;`

db.query(use, err => {if (err) console.error(err);});


const createUsersTable = `
  CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    login VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    avatar VARCHAR(255) NULL,
    role ENUM('user','admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    email_confirmed BOOLEAN DEFAULT FALSE,
    rating INT DEFAULT 0
  )
`;


db.query(createUsersTable, err => {if (err) console.error(err);});

module.exports = db;
