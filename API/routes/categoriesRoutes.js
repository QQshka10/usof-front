const express = require('express');
const router = express.Router();
const { createCategory, getAllCategories, getCategoryById, updateCategory, deleteCategory } = require('../controllers/categoriesController');
const auth = require('../middlewares/auth');
const checkRole = require('../middlewares/checkRole');

router.post('/', auth, checkRole('admin'), createCategory);

router.get('/', getAllCategories);

router.get('/:id', getCategoryById);

router.patch('/:id', auth, checkRole('admin'), updateCategory);

router.delete('/:id', auth, checkRole('admin'), deleteCategory);

module.exports = router;
