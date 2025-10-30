const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { createPost, getPosts, getPostById, updatePost, deletePost, toggleLockPost } = require('../controllers/postsController');

router.post('/', auth, createPost);
router.get('/', getPosts);
router.get('/:id', getPostById);

router.patch('/:id', auth, updatePost);
router.delete('/:id', auth, deletePost);
router.patch('/:id/lock', auth, toggleLockPost);

module.exports = router;
