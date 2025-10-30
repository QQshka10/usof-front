//db.js

const mysql = require('mysql2/promise');

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '23451',
  database: 'usof',
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = { db };
