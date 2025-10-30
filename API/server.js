const express = require('express');
require('dotenv').config();
require('./databases/index');
const app = express();
const cors = require('cors'); 

// В server.js обнови CORS:
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'], // Добавляем фронтенд
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));


app.use(express.json());

const { ensureUploadsDir } = require("./controllers/usersController")
ensureUploadsDir()

const auth = require('./middlewares/auth');
const isAdmin = require('./middlewares/isAdmin');
const adminPanel = require('./admin_panel/index');
app.use('/admin', auth, isAdmin, adminPanel);

const usersRoutes = require('./routes/usersRoutes');
app.use('/api/users', usersRoutes);

const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

app.use('/uploads', express.static('uploads'));

const postsRoutes = require('./routes/postsRoutes');
app.use('/api/posts', postsRoutes);

const commentsRoutes = require('./routes/commentsRoutes');
app.use('/api', commentsRoutes);

const categoriesRoutes = require('./routes/categoriesRoutes');
app.use('/api/categories', categoriesRoutes);

const likesRoutes = require('./routes/likesRoutes');
app.use('/api', likesRoutes);

const favoritesRoutes = require('./routes/favoritesRoutes');
app.use('/api', favoritesRoutes);

const reportsRoutes = require('./routes/reportsRoutes');
app.use('/api', reportsRoutes);

const tutorialsRoutes = require('./routes/tutorialsRoutes');
app.use('/api', tutorialsRoutes);

app.get('/ping', (req, res) => res.json({ status: 'ok' }));

app.listen(3000, () => {
    console.log('Сервер запущений на http://localhost:3000');
    console.log(`Admin Panel доступна: http://localhost:3000/admin`);
});
