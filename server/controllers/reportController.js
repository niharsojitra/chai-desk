import { Order, Expense } from '../models/index.js';
import { wrap } from '../utils/wrap.js';

const round2 = n => Math.round(n * 100) / 100;
const currentMonth = () => new Date().toISOString().slice(0, 7);

// Escapes a single CSV value so commas, quotes, or newlines do not break columns
const csvCell = v => {
  const s = String(v ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

async function buildMonthlyReport(rawMonth) {
  const month = rawMonth || currentMonth();
  if (!/^\d{4}-\d{2}$/.test(month)) throw new Error('Month must be in YYYY-MM format');

  const [year, mon] = month.split('-').map(Number);
  if (mon < 1 || mon > 12) throw new Error('Invalid month');

  const start = new Date(year, mon - 1, 1, 0, 0, 0, 0);
  const end = new Date(year, mon, 1, 0, 0, 0, 0);
  const daysInMonth = new Date(year, mon, 0).getDate();

  const [orders, expensesList] = await Promise.all([
    Order.find({ paidAt: { $gte: start, $lt: end } }),
    Expense.find({ createdAt: { $gte: start, $lt: end } }),
  ]);

  const byPayment = { Cash: 0, UPI: 0, Card: 0 };
  const itemMap = {};
  const dailyTotals = Array(daysInMonth).fill(0);

  let sales = 0;
  for (const o of orders) {
    sales += o.total;
    if (byPayment[o.payment] !== undefined) byPayment[o.payment] += o.total;
    dailyTotals[o.paidAt.getDate() - 1] += o.total;
    for (const l of o.lines) {
      if (!itemMap[l.name]) itemMap[l.name] = { name: l.name, qty: 0, revenue: 0 };
      itemMap[l.name].qty += l.qty;
      itemMap[l.name].revenue += l.price * l.qty;
    }
  }

  const catMap = {};
  let expenses = 0;
  for (const e of expensesList) {
    expenses += e.amount;
    catMap[e.category] = (catMap[e.category] || 0) + e.amount;
  }

  sales = round2(sales);
  expenses = round2(expenses);
  for (const k of Object.keys(byPayment)) byPayment[k] = round2(byPayment[k]);

  return {
    month,
    orderCount: orders.length,
    sales,
    expenses,
    profit: round2(sales - expenses),
    byPayment,
    topItems: Object.values(itemMap)
      .map(i => ({ ...i, revenue: round2(i.revenue) }))
      .sort((a, b) => b.qty - a.qty),
    byCategory: Object.entries(catMap)
      .map(([category, amount]) => ({ category, amount: round2(amount) }))
      .sort((a, b) => b.amount - a.amount),
    dailySales: dailyTotals.map((total, idx) => ({
      day: idx + 1,
      date: `${month}-${String(idx + 1).padStart(2, '0')}`,
      total: round2(total),
    })),
  };
}

export const getMonthlyReport = wrap(req => buildMonthlyReport(req.query.month));

// Generates and downloads a CSV summary on the server
export const exportMonthlyReportCsv = async (req, res) => {
  try {
    const r = await buildMonthlyReport(req.query.month);
    const lines = [
      ['Chai Desk Monthly Report', r.month],
      [],
      ['Summary', 'Value'],
      ['Bills', r.orderCount],
      ['Sales (INR)', r.sales],
      ['Expenses (INR)', r.expenses],
      ['Profit (INR)', r.profit],
      [],
      ['Payment Type', 'Amount (INR)'],
      ...Object.entries(r.byPayment),
      [],
      ['Best-Selling Item', 'Qty Sold', 'Revenue (INR)'],
      ...r.topItems.map(i => [i.name, i.qty, i.revenue]),
      [],
      ['Expense Category', 'Amount (INR)'],
      ...r.byCategory.map(c => [c.category, c.amount]),
      [],
      ['Date', 'Sales (INR)'],
      ...r.dailySales.map(d => [d.date, d.total]),
    ];

    const csv = lines.map(row => row.map(csvCell).join(',')).join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="chai-desk-report-${r.month}.csv"`);
    res.send(csv);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};
