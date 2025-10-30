const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { createReport, getAllReports, updateReportStatus } = require('../controllers/reportsController');

router.post('/reports', auth, createReport);
router.get('/reports', auth, getAllReports);
router.patch('/reports/:id', auth, updateReportStatus);

module.exports = router;
