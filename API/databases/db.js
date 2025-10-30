const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '23451'
});

db.query('CREATE DATABASE IF NOT EXISTS usof', err => {if (err) console.error(err);});

module.exports = db;
