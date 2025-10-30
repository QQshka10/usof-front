const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { likePost, getPostLikes, removeLikePost, likeComment, getCommentLikes, removeLikeComment } = require('../controllers/likesController');

router.post('/posts/:id/like', auth, likePost);
router.get('/posts/:id/like', getPostLikes);
router.delete('/posts/:id/like', auth, removeLikePost);

router.post('/comments/:id/like', auth, likeComment);
router.get('/comments/:id/like', getCommentLikes);
router.delete('/comments/:id/like', auth, removeLikeComment);

module.exports = router;
