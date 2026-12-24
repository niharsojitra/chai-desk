import mongoose from 'mongoose';
const s = new mongoose.Schema({
  name: { type: String, required: true },
  qty: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true },
  low: { type: Number, required: true, min: 0 },
}, { timestamps: true });
export default mongoose.model('Ingredient', s);
