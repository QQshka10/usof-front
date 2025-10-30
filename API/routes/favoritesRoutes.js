const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { addFavorite, removeFavorite, getUserFavorites } = require('../controllers/favoritesController');

router.post('/posts/:id/favorite', auth, addFavorite);
router.delete('/posts/:id/favorite', auth, removeFavorite);
router.get('/users/:id/favorites', auth, getUserFavorites);

module.exports = router;
