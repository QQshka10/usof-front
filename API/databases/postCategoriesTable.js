const db = require('./db');

const createPostCategoriesTable = `
    CREATE TABLE IF NOT EXISTS post_categories (
    post_id INT NOT NULL,
    category_id INT NOT NULL,
    PRIMARY KEY (post_id, category_id),
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );
`;

db.query(createPostCategoriesTable, err => {if (err) console.error(err);});

module.exports = db;
