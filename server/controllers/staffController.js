import { Staff, Attendance } from '../models/index.js';
import { wrap } from '../utils/wrap.js';
import { notifyOrders } from '../config/socket.js';

const todayStr = () => new Date().toISOString().slice(0, 10);
const currentMonth = () => todayStr().slice(0, 7);
const validMonth = m => (/^\d{4}-\d{2}$/.test(m) ? m : null);

export const listStaff = wrap(async req => {
  const month = validMonth(String(req.query.month || '')) || currentMonth();
  const today = todayStr();

  const [staff, monthLogs, todayLogs] = await Promise.all([
    Staff.find().sort({ name: 1 }),
    Attendance.find({ date: { $gte: `${month}-01`, $lte: `${month}-31` } }),
    Attendance.find({ date: today }),
  ]);

  const countsByStaff = {};
  for (const log of monthLogs) {
    const id = String(log.staff);
    if (!countsByStaff[id]) countsByStaff[id] = { Present: 0, Late: 0, Leave: 0 };
    countsByStaff[id][log.status]++;
  }
  const todayByStaff = {};
  for (const log of todayLogs) todayByStaff[String(log.staff)] = log.status;

  return staff.map(s => {
    const id = String(s._id);
    return {
      _id: s._id,
      name: s.name,
      job: s.job,
      salary: s.salary,
      today: todayByStaff[id] || null,
      counts: countsByStaff[id] || { Present: 0, Late: 0, Leave: 0 },
      salaryPaid: (s.paidMonths || []).includes(month),
    };
  });
});

export const createStaff = wrap(async ({ body }) => {
  const name = String(body.name || '').trim();
  const job = String(body.job || '').trim();
  const salary = Number(body.salary);
  if (!name || !job) throw new Error('Name and job are required');
  if (!Number.isFinite(salary) || salary < 0) throw new Error('Invalid salary');
  const s = await Staff.create({ name, job, salary });
  notifyOrders();
  return s;
});

export const updateStaff = wrap(async req => {
  const patch = {};
  if (req.body.name !== undefined) {
    const name = String(req.body.name).trim();
    if (!name) throw new Error('Name cannot be empty');
    patch.name = name;
  }
  if (req.body.job !== undefined) {
    const job = String(req.body.job).trim();
    if (!job) throw new Error('Job cannot be empty');
    patch.job = job;
  }
  if (req.body.salary !== undefined) {
    const salary = Number(req.body.salary);
    if (!Number.isFinite(salary) || salary < 0) throw new Error('Invalid salary');
    patch.salary = salary;
  }
  const s = await Staff.findByIdAndUpdate(req.params.id, patch, { new: true, runValidators: true });
  if (!s) throw new Error('Staff member not found');
  notifyOrders();
  return s;
});

export const deleteStaff = wrap(async req => {
  const s = await Staff.findByIdAndDelete(req.params.id);
  if (!s) throw new Error('Staff member not found');
  await Attendance.deleteMany({ staff: req.params.id });
  notifyOrders();
  return { ok: true };
});

// Saves attendance for a specific date (defaults to today)
export const markAttendance = wrap(async req => {
  const { status } = req.body;
  if (!['Present', 'Late', 'Leave'].includes(status)) throw new Error('Invalid status');
  const date = req.body.date && /^\d{4}-\d{2}-\d{2}$/.test(req.body.date) ? req.body.date : todayStr();

  const staff = await Staff.findById(req.params.id);
  if (!staff) throw new Error('Staff member not found');

  const log = await Attendance.findOneAndUpdate(
    { staff: staff._id, date },
    { $set: { status } },
    { new: true, upsert: true }
  );
  notifyOrders();
  return log;
});

// Marks or unmarks salary as paid for a given month (YYYY-MM)
export const toggleSalaryPaid = wrap(async req => {
  const month = validMonth(String(req.body.month || ''));
  if (!month) throw new Error('Valid month (YYYY-MM) is required');
  const paid = Boolean(req.body.paid);

  const update = paid ? { $addToSet: { paidMonths: month } } : { $pull: { paidMonths: month } };
  const s = await Staff.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!s) throw new Error('Staff member not found');
  return { _id: s._id, month, salaryPaid: s.paidMonths.includes(month) };
});
