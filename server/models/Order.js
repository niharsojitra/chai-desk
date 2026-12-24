import mongoose from 'mongoose';
const s = new mongoose.Schema({
  table: { type: String, required: true },
  note: String,
  lines: [{ item: mongoose.Schema.Types.ObjectId, name: String, price: Number, qty: Number }],
  // sparse allows multiple unpaid orders without a bill number
  billNo: { type: Number, unique: true, sparse: true },
  subtotal: { type: Number, min: 0 },
  discountType: { type: String, enum: ['none', 'flat', 'percent'], default: 'none' },
  discountValue: { type: Number, default: 0, min: 0 },
  discount: { type: Number, default: 0, min: 0 },
  gstPercent: { type: Number, default: 0, min: 0, max: 100 },
  tax: { type: Number, default: 0, min: 0 },
  total: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['new', 'ready', 'served', 'cancelled'], default: 'new' },
  source: { type: String, enum: ['staff', 'customer'], default: 'staff' },
  payment: { type: String, enum: ['Cash', 'UPI', 'Card'] },
  paidAt: Date,
}, { timestamps: true });
export default mongoose.model('Order', s);
