const db = require('./db');

const resetTable = `
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    type ENUM('password_reset','email_confirm') DEFAULT 'password_reset',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
`;

db.query(resetTable, err => {if (err) console.error(err);});

module.exports = db;
