//index.js

const express = require('express');
const path = require('path');


const usersRouter = require('./routes/users');
const postsRouter = require('./routes/posts');
const categoriesRouter = require('./routes/categories');
const commentsRouter = require('./routes/comments');
const reportsRouter = require('./routes/reports');
const tutorialsRouter = require('./routes/tutorials');
const likesRouter = require('./routes/likes');

const router = express.Router();


router.use(express.json());
router.use(express.urlencoded({ extended: true }));


router.use('/static', express.static(path.join(__dirname, 'public')));


router.use('/api/users', usersRouter);
router.use('/api/posts', postsRouter);
router.use('/api/categories', categoriesRouter);
router.use('/api/comments', commentsRouter);
router.use('/api/reports', reportsRouter);
router.use('/api/tutorials', tutorialsRouter);
router.use('/api/likes', likesRouter);


// router.get('/', (req, res) => res.redirect('/admin/users'));
// router.get('/users', (req, res) => res.sendFile(path.join(__dirname, 'views', 'users.html')));
// router.get('/posts', (req, res) => res.sendFile(path.join(__dirname, 'views', 'posts.html')));
// router.get('/categories', (req, res) => res.sendFile(path.join(__dirname, 'views', 'categories.html')));
// router.get('/comments', (req, res) => res.sendFile(path.join(__dirname, 'views', 'comments.html')));
// router.get('/reports', (req, res) => res.sendFile(path.join(__dirname, 'views', 'reports.html')));
// router.get('/tutorials', (req, res) => res.sendFile(path.join(__dirname, 'views', 'tutorials.html')));
// router.get('/likes', (req, res) => res.sendFile(path.join(__dirname, 'views', 'likes.html')));

module.exports = router;
