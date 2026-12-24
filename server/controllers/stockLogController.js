import { Ingredient, Expense, StockPurchase, Wastage } from '../models/index.js';
import { wrap } from '../utils/wrap.js';
import { notifyOrders } from '../config/socket.js';

export const listPurchases = wrap(() =>
  StockPurchase.find().populate('ingredient', 'name unit').sort({ date: -1, createdAt: -1 }).limit(100)
);

// Records a stock purchase, adds qty to the ingredient, and creates a matching Expense
export const addPurchase = wrap(async ({ body }) => {
  const qty = Number(body.qty);
  const cost = Number(body.cost);
  const vendor = String(body.vendor || '').trim().slice(0, 80);
  const date = body.date ? new Date(body.date) : new Date();

  if (!body.ingredient) throw new Error('Select an ingredient');
  if (!Number.isFinite(qty) || qty <= 0) throw new Error('Quantity must be greater than 0');
  if (!Number.isFinite(cost) || cost < 0) throw new Error('Cost cannot be negative');
  if (Number.isNaN(date.getTime())) throw new Error('Invalid date');

  const ing = await Ingredient.findByIdAndUpdate(
    body.ingredient,
    { $inc: { qty } },
    { new: true }
  );
  if (!ing) throw new Error('Ingredient not found');

  const purchase = await StockPurchase.create({ ingredient: ing._id, qty, cost, vendor, date });
  // Keep expenses in sync automatically when buying stock
  await Expense.create({
    title: `Stock: ${ing.name} (${qty} ${ing.unit})${vendor ? ' - ' + vendor : ''}`,
    category: 'Stock',
    amount: cost,
  });

  notifyOrders();
  return purchase.populate('ingredient', 'name unit');
});

export const listWastage = wrap(() =>
  Wastage.find().populate('ingredient', 'name unit').sort({ date: -1, createdAt: -1 }).limit(100)
);

// Records wasted stock and subtracts qty only if enough stock exists
export const addWastage = wrap(async ({ body }) => {
  const qty = Number(body.qty);
  const reason = String(body.reason || '').trim().slice(0, 120);
  const date = body.date ? new Date(body.date) : new Date();

  if (!body.ingredient) throw new Error('Select an ingredient');
  if (!Number.isFinite(qty) || qty <= 0) throw new Error('Quantity must be greater than 0');
  if (!reason) throw new Error('Reason is required');
  if (Number.isNaN(date.getTime())) throw new Error('Invalid date');

  const ing = await Ingredient.findOneAndUpdate(
    { _id: body.ingredient, qty: { $gte: qty } },
    { $inc: { qty: -qty } },
    { new: true }
  );
  if (!ing) throw new Error('Ingredient not found or not enough stock');

  const wastage = await Wastage.create({ ingredient: ing._id, qty, reason, date });
  notifyOrders();
  return wastage.populate('ingredient', 'name unit');
});
