import jwt from 'jsonwebtoken';

// auth() = any logged-in user. auth('manager') = manager or owner only.
export function auth(...roles) {
  return (req, res, next) => {
    try {
      const user = jwt.verify(req.headers.authorization || '', process.env.JWT_SECRET);
      if (user.role !== 'owner' && roles.length && !roles.includes(user.role))
        return res.status(403).json({ error: 'Not allowed' });
      req.user = user;
      next();
    } catch {
      res.status(401).json({ error: 'Please log in' });
    }
  };
}
