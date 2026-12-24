import { Order, Expense, Ingredient, Vendor, Staff, Attendance } from '../models/index.js';
import { wrap } from '../utils/wrap.js';

const sum = (list, key) => list.reduce((s, x) => s + x[key], 0);

export const getDashboard = wrap(async () => {
  const day = new Date(); day.setHours(0, 0, 0, 0);
  const month = new Date(day); month.setDate(1);
  const todayStr = new Date().toISOString().slice(0, 10);
  const [orders, expenses, stock, vendors, staff, todayLogs] = await Promise.all([
    Order.find({ paidAt: { $gte: month } }),
    Expense.find({ createdAt: { $gte: month } }),
    Ingredient.find(), Vendor.find(), Staff.find(),
    Attendance.find({ date: todayStr, status: { $in: ['Present', 'Late'] } }),
  ]);
  const cats = {};
  expenses.forEach(e => { cats[e.category] = (cats[e.category] || 0) + e.amount; });
  const today = orders.filter(o => o.paidAt >= day);
  const hours = Array(24).fill(0), pay = { Cash: 0, UPI: 0, Card: 0 }, sold = {};
  today.forEach(o => { hours[o.paidAt.getHours()] += o.total; pay[o.payment] += o.total; });
  orders.forEach(o => o.lines.forEach(l => { sold[l.name] = (sold[l.name] || 0) + l.qty; }));
  const sale = sum(today, 'total');
  const spent = sum(expenses.filter(e => e.createdAt >= day), 'amount');
  return {
    sale, spent, profit: sale - spent, hours, pay,
    monthSale: sum(orders, 'total'), monthSpent: sum(expenses, 'amount'),
    top: Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 3),
    cats: Object.entries(cats).sort((a, b) => b[1] - a[1]),
    dues: sum(vendors, 'due'),
    present: todayLogs.length, staffTotal: staff.length,
    low: stock.filter(i => i.qty <= i.low),
  };
});
