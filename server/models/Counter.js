import mongoose from 'mongoose';

// Tracks auto-incrementing numbers (e.g. billNo) atomically in MongoDB
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

export default mongoose.model('Counter', counterSchema);
