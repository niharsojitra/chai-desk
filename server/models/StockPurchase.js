import mongoose from 'mongoose';

const stockPurchaseSchema = new mongoose.Schema({
  ingredient: { type: mongoose.Schema.Types.ObjectId, ref: 'Ingredient', required: true },
  qty: { type: Number, required: true, min: 0.001 },
  cost: { type: Number, required: true, min: 0 },
  vendor: { type: String, trim: true, default: '' },
  date: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('StockPurchase', stockPurchaseSchema);
