import mongoose from 'mongoose';

// Single café-wide settings document edited by the owner
const settingsSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'cafe' },
  gstPercent: { type: Number, default: 0, min: 0, max: 100 },
});

export default mongoose.model('Settings', settingsSchema);
