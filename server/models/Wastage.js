import mongoose from 'mongoose';

const wastageSchema = new mongoose.Schema({
  ingredient: { type: mongoose.Schema.Types.ObjectId, ref: 'Ingredient', required: true },
  qty: { type: Number, required: true, min: 0.001 },
  reason: { type: String, required: true, trim: true },
  date: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('Wastage', wastageSchema);
