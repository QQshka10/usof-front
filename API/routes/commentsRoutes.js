const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const checkRole = require('../middlewares/checkRole');
const { createComment, getCommentsByPost, updateComment, deleteComment, changeStatus, getUserComments } = require('../controllers/commentsController');

router.post('/posts/:id/comments', auth, createComment);
router.get('/posts/:id/comments', getCommentsByPost);
router.patch('/comments/:id', auth, updateComment);
router.delete('/comments/:id', auth, deleteComment);
router.patch('/comments/:id/status', auth, checkRole('admin'), changeStatus);
router.get('/users/:userId/comments', getUserComments);

module.exports = router;
