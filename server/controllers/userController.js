import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import { wrap } from '../utils/wrap.js';

const ROLES = ['owner', 'manager', 'cashier', 'kitchen'];

// Never return password hashes to the client
export const listUsers = wrap(async () =>
  User.find({}, '-password').sort({ username: 1 })
);

export const createUser = wrap(async req => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  const role = String(req.body.role || '');

  if (username.length < 3) throw new Error('Username must be at least 3 characters');
  if (password.length < 6) throw new Error('Password must be at least 6 characters');
  if (!ROLES.includes(role)) throw new Error('Invalid role');

  const exists = await User.findOne({ username });
  if (exists) throw new Error('Username is already taken');

  // Hash password before saving so plain text is never stored in MongoDB
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, password: hash, role });
  return { _id: user._id, username: user.username, role: user.role };
});

export const changePassword = wrap(async req => {
  const password = String(req.body.password || '');
  if (password.length < 6) throw new Error('Password must be at least 6 characters');

  const hash = await bcrypt.hash(password, 10);
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { password: hash },
    { new: true }
  ).select('-password');
  if (!user) throw new Error('User not found');
  return user;
});

export const deleteUser = wrap(async req => {
  const user = await User.findById(req.params.id);
  if (!user) throw new Error('User not found');

  // Always keep at least one owner so nobody gets permanently locked out
  if (user.role === 'owner') {
    const ownerCount = await User.countDocuments({ role: 'owner' });
    if (ownerCount <= 1) throw new Error('Cannot delete the last owner account');
  }

  await user.deleteOne();
  return { ok: true };
});
