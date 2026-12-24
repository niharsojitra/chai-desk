import mongoose from 'mongoose';

// One attendance record per staff member per day (date stored as YYYY-MM-DD)
const attendanceSchema = new mongoose.Schema({
  staff: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true },
  date: { type: String, required: true },
  status: { type: String, enum: ['Present', 'Late', 'Leave'], required: true },
}, { timestamps: true });

attendanceSchema.index({ staff: 1, date: 1 }, { unique: true });

export default mongoose.model('Attendance', attendanceSchema);
