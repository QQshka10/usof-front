const express = require('express');
const router = express.Router();
const { getAllUsers, createUser, updateUser, uploadAvatar, deleteUser, getUserById, getUserPosts } = require('../controllers/usersController');
const auth = require('../middlewares/auth');
const checkRole = require('../middlewares/checkRole');
const upload = require('../middlewares/upload');

router.get('/admin/users', auth, checkRole('admin'), (req, res) => {
  res.json({ message: 'Тільки адмін бачить це' });
});

router.get('/', getAllUsers);
router.post('/', auth, checkRole('admin'), createUser);
router.patch('/avatar-upload', auth, upload.single('avatar'), uploadAvatar);
router.patch('/:id', auth, updateUser);
router.delete('/:id', auth, deleteUser);
router.get('/:id', auth, getUserById);

router.get('/:id/posts', auth, getUserPosts);

module.exports = router;
