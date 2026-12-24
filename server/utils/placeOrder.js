import { Item, Ingredient, Order } from '../models/index.js';
import { notifyOrders } from '../config/socket.js';

// Shared by both staff orders and public QR orders:
// looks up real prices on the server and deducts stock atomically with rollback on failure
export async function placeOrderWithStock({ table, note, lines: rawLines, source = 'staff' }) {
  const lines = [];
  const need = {};

  for (const { id, qty } of rawLines || []) {
    if (!Number.isInteger(qty) || qty < 1) throw new Error('Bad quantity');
    const item = await Item.findById(id);
    if (!item) throw new Error('Item not found');
    if (item.available === false) throw new Error(`${item.name} is currently unavailable`);
    lines.push({ item: item._id, name: item.name, price: item.price, qty });
    for (const r of item.recipe) {
      need[r.ingredient] = (need[r.ingredient] || 0) + r.qty * qty;
    }
  }
  if (!lines.length) throw new Error('Order is empty');

  const taken = [];
  try {
    for (const [id, q] of Object.entries(need)) {
      // Only deducts if enough stock is left, in one atomic step
      const r = await Ingredient.updateOne({ _id: id, qty: { $gte: q } }, { $inc: { qty: -q } });
      if (!r.modifiedCount) throw new Error('Not enough stock');
      taken.push([id, q]);
    }
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const order = await Order.create({
      table: String(table).trim(),
      note: String(note || '').slice(0, 120),
      lines,
      subtotal,
      total: subtotal,
      source,
    });
    notifyOrders();
    return order;
  } catch (e) {
    // Undo any stock deductions if a later ingredient runs short
    for (const [id, q] of taken) {
      await Ingredient.updateOne({ _id: id }, { $inc: { qty: q } });
    }
    throw e;
  }
}
