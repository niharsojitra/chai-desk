import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

export async function login(req, res) {
  try {
    const user = await User.findOne({ username: String(req.body.username) });
    const ok = user && await bcrypt.compare(String(req.body.password), user.password);
    if (!ok) return res.status(401).json({ error: 'Wrong username or password' });
    const token = jwt.sign({ role: user.role }, process.env.JWT_SECRET, { expiresIn: '12h' });
    res.json({ token, role: user.role });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
