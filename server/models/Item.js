import mongoose from 'mongoose';
const s = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, default: 'Other' },
  price: { type: Number, required: true, min: 0 },
  available: { type: Boolean, default: true },
  recipe: [{ ingredient: { type: mongoose.Schema.Types.ObjectId, ref: 'Ingredient' }, qty: Number }],
}, { timestamps: true });
export default mongoose.model('Item', s);
