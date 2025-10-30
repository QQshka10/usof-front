const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { createTutorial, getTutorials, deleteTutorial } = require('../controllers/tutorialsController');

router.post('/tutorials', auth, createTutorial);
router.get('/tutorials', auth, getTutorials);
router.delete('/tutorials/:id', auth, deleteTutorial);

module.exports = router;
