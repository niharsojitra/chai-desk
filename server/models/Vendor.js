import mongoose from 'mongoose';
const s = new mongoose.Schema({
  name: { type: String, required: true },
  supplies: { type: String, required: true },
  due: { type: Number, required: true, min: 0 },
}, { timestamps: true });
export default mongoose.model('Vendor', s);
