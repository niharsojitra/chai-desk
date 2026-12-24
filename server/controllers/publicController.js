import { Item } from '../models/index.js';
import { wrap } from '../utils/wrap.js';
import { placeOrderWithStock } from '../utils/placeOrder.js';

// Public menu: available items only, without internal recipe/stock details
export const getPublicMenu = wrap(() =>
  Item.find({ available: { $ne: false } }, 'name category price').sort('category name')
);

// Public QR order endpoint with strict input limits to prevent abuse
export const createPublicOrder = wrap(async ({ body }) => {
  const tableNum = Number(body.table);
  if (!Number.isInteger(tableNum) || tableNum < 1 || tableNum > 30) {
    throw new Error('Table number must be between 1 and 30');
  }

  const lines = body.lines;
  if (!Array.isArray(lines) || !lines.length) {
    throw new Error('Order is empty');
  }
  if (lines.length > 20) {
    throw new Error('Maximum 20 items per order');
  }
  for (const line of lines) {
    if (!Number.isInteger(line?.qty) || line.qty < 1 || line.qty > 10) {
      throw new Error('Quantity must be between 1 and 10 per item');
    }
  }

  // Reuses shared helper: prices are looked up from DB and stock is deducted atomically
  const order = await placeOrderWithStock({
    table: String(tableNum),
    note: body.note,
    lines,
    source: 'customer',
  });
  return { _id: order._id, table: order.table, total: order.total, lines: order.lines };
});
