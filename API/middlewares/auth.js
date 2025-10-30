const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'Немає токена' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Немає токена' });

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Невірний токен' });
  }
};

module.exports = auth;
