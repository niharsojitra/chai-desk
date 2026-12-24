import mongoose from 'mongoose';
const s = new mongoose.Schema({
  name: { type: String, required: true },
  job: { type: String, required: true },
  salary: { type: Number, required: true, min: 0 },
  // Months (YYYY-MM) where salary has been marked as paid
  paidMonths: { type: [String], default: [] },
}, { timestamps: true });
export default mongoose.model('Staff', s);
