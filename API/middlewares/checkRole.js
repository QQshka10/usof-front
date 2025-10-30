module.exports = function checkRole(requiredRole) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Не авторизований' });
    }

    if (req.user.role !== requiredRole) {
      return res.status(403).json({ message: 'Доступ заборонено' });
    }

    next();
  };
};
