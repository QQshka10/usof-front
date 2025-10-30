const db = require('../databases/db');

const createReport = (req, res) => {
  const userId = req.user.id;
  const { target_type, target_id, reason } = req.body;

  if (!['post', 'comment'].includes(target_type)) {
    return res.status(400).json({ message: 'Невірний тип скарги (post|comment)' });
  }

  const query = `INSERT INTO reports (user_id, target_type, target_id, reason) VALUES (?, ?, ?, ?)`;

  db.query(query, [userId, target_type, target_id, reason], (err, result) => {
    if (err) return res.status(500).json({ message: 'Помилка при створенні скарги' });
    res.status(201).json({ message: 'Скаргу надіслано', reportId: result.insertId });
  });
};

const getAllReports = (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Доступ заборонено' });
  }

  const query = `
    SELECT r.id, r.target_type, r.target_id, r.reason, r.status, r.created_at,
           u.login AS author
    FROM reports r
    JOIN users u ON r.user_id = u.id
    ORDER BY r.created_at DESC
  `;

  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ message: 'Помилка при отриманні скарг' });
    res.json(results);
  });
};

const updateReportStatus = (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Доступ заборонено' });
  }

  const { id } = req.params;
  const { status } = req.body;

  if (!['reviewed', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Невірний статус (reviewed|rejected)' });
  }

  const query = `UPDATE reports SET status = ? WHERE id = ?`;

  db.query(query, [status, id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Помилка при оновленні скарги' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Скаргу не знайдено' });

    res.json({ message: `Статус скарги змінено на ${status}` });
  });
};

module.exports = { createReport, getAllReports, updateReportStatus };
