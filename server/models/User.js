import mongoose from 'mongoose';
const s = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, required: true, enum: ['owner', 'manager', 'cashier', 'kitchen'] },
});
export default mongoose.model('User', s);
