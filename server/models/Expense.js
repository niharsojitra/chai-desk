import mongoose from 'mongoose';
const s = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  amount: { type: Number, required: true, min: 0 },
}, { timestamps: true });
export default mongoose.model('Expense', s);
