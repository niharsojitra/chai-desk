import { Item, Ingredient, Order, Counter, Settings } from '../models/index.js';
import { wrap } from '../utils/wrap.js';
import { notifyOrders } from '../config/socket.js';
import { placeOrderWithStock } from '../utils/placeOrder.js';

const startOfDay = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const round2 = n => Math.round(n * 100) / 100;
const HISTORY_PAGE_SIZE = 20;

// Orders still in the kitchen, or served but not yet paid (cancelled ones are hidden)
export const listOrders = wrap(() =>
  Order.find({ status: { $ne: 'cancelled' }, $or: [{ payment: null }, { status: { $ne: 'served' } }] }).sort('createdAt'));

// Paid order history with filters and 20-per-page pagination (owner & manager)
export const orderHistory = wrap(async req => {
  const filter = { payment: { $ne: null }, paidAt: { $ne: null } };
  const { from, to, payment, table, billNo } = req.query;

  if (from || to) {
    filter.paidAt = {};
    if (from) {
      const start = new Date(from);
      if (Number.isNaN(start.getTime())) throw new Error('Invalid from date');
      start.setHours(0, 0, 0, 0);
      filter.paidAt.$gte = start;
    }
    if (to) {
      const end = new Date(to);
      if (Number.isNaN(end.getTime())) throw new Error('Invalid to date');
      end.setHours(23, 59, 59, 999);
      filter.paidAt.$lte = end;
    }
  }
  if (payment && ['Cash', 'UPI', 'Card'].includes(payment)) filter.payment = payment;
  if (table && String(table).trim()) filter.table = String(table).trim();
  if (billNo !== undefined && String(billNo).trim() !== '') {
    const n = Number(billNo);
    if (!Number.isInteger(n) || n < 1) throw new Error('Bill number must be a positive integer');
    filter.billNo = n;
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const [items, total] = await Promise.all([
    Order.find(filter)
      .sort({ paidAt: -1, billNo: -1 })
      .skip((page - 1) * HISTORY_PAGE_SIZE)
      .limit(HISTORY_PAGE_SIZE),
    Order.countDocuments(filter),
  ]);
  return { items, total, page, pages: Math.max(1, Math.ceil(total / HISTORY_PAGE_SIZE)) };
});

// Day closing: how much came in today by Cash, UPI and Card
export const closing = wrap(async () => {
  const paid = await Order.find({ paidAt: { $gte: startOfDay() } });
  const by = { Cash: 0, UPI: 0, Card: 0 };
  paid.forEach(o => { by[o.payment] += o.total; });
  return { by, total: paid.reduce((s, o) => s + o.total, 0), count: paid.length };
});

export const createOrder = wrap(({ body }) =>
  placeOrderWithStock({
    table: body.table,
    note: body.note,
    lines: body.lines,
    source: 'staff',
  })
);

// Cancel an unpaid order that the kitchen has not started, and put the stock back
export const cancelOrder = wrap(async req => {
  const o = await Order.findOneAndUpdate({ _id: req.params.id, payment: null, status: 'new' }, { status: 'cancelled' });
  if (!o) throw new Error('This order can no longer be cancelled');
  for (const l of o.lines) {
    const item = await Item.findById(l.item);
    for (const r of item?.recipe || []) await Ingredient.updateOne({ _id: r.ingredient }, { $inc: { qty: r.qty * l.qty } });
  }
  notifyOrders();
  return o;
});

export const setStatus = wrap(async req => {
  if (!['ready', 'served'].includes(req.body.status)) throw new Error('Bad status');
  const o = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status });
  notifyOrders();
  return o;
});

export const payOrder = wrap(async req => {
  if (!['Cash', 'UPI', 'Card'].includes(req.body.payment)) throw new Error('Bad payment');

  // Load the unpaid order first so we recompute all totals strictly on the server
  const order = await Order.findOne({ _id: req.params.id, payment: null, status: { $ne: 'cancelled' } });
  if (!order) throw new Error('Order not found or already paid');

  const subtotal = round2(order.lines.reduce((s, l) => s + l.price * l.qty, 0));
  const rawType = req.body.discountType || 'none';
  if (!['none', 'flat', 'percent'].includes(rawType)) throw new Error('Bad discount type');

  const rawValue = rawType === 'none' ? 0 : Number(req.body.discountValue || 0);
  if (!Number.isFinite(rawValue) || rawValue < 0) throw new Error('Discount cannot be negative');
  if (rawType === 'percent' && rawValue > 100) throw new Error('Percent discount cannot exceed 100');

  let discount = 0;
  if (rawType === 'flat') discount = Math.min(rawValue, subtotal);
  if (rawType === 'percent') discount = subtotal * (rawValue / 100);
  discount = round2(discount);

  // Read GST% from Settings in the database (never trust a GST rate from the browser)
  const settings = await Settings.findOne({ key: 'cafe' });
  const gstPercent = settings?.gstPercent || 0;
  const taxable = Math.max(0, subtotal - discount);
  const tax = round2(taxable * (gstPercent / 100));
  const total = round2(taxable + tax);

  // Atomically reserve the next bill number
  const counter = await Counter.findOneAndUpdate(
    { _id: 'billNo' },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const updated = await Order.findOneAndUpdate(
    { _id: order._id, payment: null, status: { $ne: 'cancelled' } },
    {
      $set: {
        payment: req.body.payment,
        paidAt: new Date(),
        billNo: counter.seq,
        subtotal,
        discountType: rawType,
        discountValue: round2(rawValue),
        discount,
        gstPercent,
        tax,
        total,
      },
    },
    { new: true }
  );
  if (!updated) throw new Error('Order was already paid');
  notifyOrders();
  return updated;
});
