import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import {
  Ingredient,
  Item,
  Order,
  Expense,
  Vendor,
  Staff,
  User,
  Counter,
  Settings,
  StockPurchase,
  Wastage,
  Attendance,
} from "./models/index.js";

await mongoose.connect(process.env.MONGO_URI);
await Promise.all(
  [
    Item,
    Ingredient,
    Order,
    Expense,
    Vendor,
    Staff,
    User,
    Counter,
    Settings,
    StockPurchase,
    Wastage,
    Attendance,
  ].map((M) => M.deleteMany()),
);

const rows = [
  // name, qty, unit, low-stock level
  ["Milk", 25, "L", 5],
  ["Coffee beans", 4, "kg", 1],
  ["Tea leaves", 3, "kg", 0.5],
  ["Sugar", 10, "kg", 2],
  ["Bread", 60, "pcs", 15],
  ["Paneer", 4, "kg", 1],
  ["Cheese slices", 18, "pcs", 20],
  ["Potatoes", 15, "kg", 3],
  ["Maggi", 50, "pcs", 10],
  ["Chocolate syrup", 3, "L", 0.5],
  ["Butter", 3, "kg", 0.5],
  ["Peri peri masala", 1, "kg", 0.2],
];
const I = {};
for (const [name, qty, unit, low] of rows)
  I[name] = await Ingredient.create({ name, qty, unit, low });
const R = (...p) => p.map(([n, qty]) => ({ ingredient: I[n]._id, qty }));

const menu = [
  // name, category, price, recipe
  [
    "Masala Chai",
    "Hot Drinks",
    40,
    R(["Milk", 0.15], ["Tea leaves", 0.01], ["Sugar", 0.01]),
  ],
  ["Ginger Tea", "Hot Drinks", 50, R(["Milk", 0.15], ["Tea leaves", 0.01])],
  [
    "Filter Coffee",
    "Hot Drinks",
    90,
    R(["Milk", 0.2], ["Coffee beans", 0.015]),
  ],
  ["Cappuccino", "Hot Drinks", 140, R(["Milk", 0.25], ["Coffee beans", 0.02])],
  [
    "Cold Coffee",
    "Cold Drinks",
    180,
    R(["Milk", 0.25], ["Coffee beans", 0.02], ["Sugar", 0.02]),
  ],
  [
    "Chocolate Shake",
    "Cold Drinks",
    200,
    R(["Milk", 0.3], ["Chocolate syrup", 0.05]),
  ],
  ["Iced Tea", "Cold Drinks", 120, R(["Tea leaves", 0.015], ["Sugar", 0.02])],
  ["Maggi", "Snacks", 70, R(["Maggi", 1], ["Butter", 0.01])],
  ["Cheese Maggi", "Snacks", 100, R(["Maggi", 1], ["Cheese slices", 1])],
  [
    "Peri Peri Fries",
    "Snacks",
    100,
    R(["Potatoes", 0.2], ["Peri peri masala", 0.01]),
  ],
  ["Bread Butter", "Snacks", 60, R(["Bread", 2], ["Butter", 0.02])],
  [
    "Cheese Toast",
    "Snacks",
    90,
    R(["Bread", 2], ["Cheese slices", 2], ["Butter", 0.01]),
  ],
  ["Paneer Sandwich", "Sandwiches", 180, R(["Bread", 2], ["Paneer", 0.08])],
  [
    "Veg Grilled Sandwich",
    "Sandwiches",
    130,
    R(["Bread", 2], ["Potatoes", 0.05], ["Cheese slices", 1]),
  ],
];
const items = await Item.create(
  menu.map(([name, category, price, recipe]) => ({
    name,
    category,
    price,
    recipe,
  })),
);

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const now = new Date();
await Settings.create({ key: "cafe", gstPercent: 5 });
let nextBill = 1;
for (let back = 24; back >= 0; back--) {
  // about 25 days of paid sales, oldest first so bill numbers grow chronologically
  const count = back === 0 ? 9 : 5 + Math.floor(Math.random() * 9);
  for (let n = 0; n < count; n++) {
    const when = new Date(now);
    when.setDate(now.getDate() - back);
    const hourMax = back === 0 ? Math.max(8, now.getHours()) : 21;
    when.setHours(
      8 + Math.floor(Math.random() * (hourMax - 7)),
      Math.floor(Math.random() * 60),
    );
    const lines = Array.from(
      { length: 1 + Math.floor(Math.random() * 3) },
      () => {
        const i = pick(items);
        return {
          item: i._id,
          name: i.name,
          price: i.price,
          qty: 1 + Math.floor(Math.random() * 2),
        };
      },
    );
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    await Order.create({
      table: String(1 + Math.floor(Math.random() * 8)),
      lines,
      status: "served",
      billNo: nextBill++,
      subtotal,
      discountType: "none",
      discountValue: 0,
      discount: 0,
      gstPercent: 0,
      tax: 0,
      total: subtotal,
      payment: pick(["Cash", "UPI", "UPI", "Card"]),
      paidAt: when,
      createdAt: when,
    });
  }
}
await Counter.create({ _id: "billNo", seq: nextBill - 1 });
for (const [table, status, picks] of [
  ["2", "new", [0, 12]],
  ["5", "new", [4, 9]],
  ["7", "ready", [7, 11]],
]) {
  const lines = picks.map((k) => ({
    item: items[k]._id,
    name: items[k].name,
    price: items[k].price,
    qty: 1,
  }));
  const subtotal = lines.reduce((s, l) => s + l.price, 0);
  await Order.create({
    table,
    lines,
    status,
    subtotal,
    total: subtotal,
    note: table === "2" ? "Less sugar" : "",
  });
}

const ago = (d) => {
  const x = new Date(now);
  x.setDate(now.getDate() - d);
  return x;
};
await Expense.create(
  [
    ["Shop rent", "Rent", 45000, 0],
    ["Gas cylinder", "Utilities", 1100, 3],
    ["Electricity bill", "Utilities", 3200, 5],
    ["Sabzi mandi", "Kitchen", 950, 0],
    ["Cleaning supplies", "Kitchen", 600, 0],
    ["Anand Dairy payment", "Vendor", 6800, 2],
    ["Bakery payment", "Vendor", 2400, 4],
    ["Coffee beans purchase", "Vendor", 5200, 8],
    ["Water supply", "Utilities", 450, 6],
    ["Staff snacks", "Kitchen", 380, 1],
    ["Repairs", "Other", 1500, 10],
  ].map(([title, category, amount, d]) => ({
    title,
    category,
    amount,
    createdAt: ago(d),
  })),
);
await Vendor.create([
  { name: "Anand Dairy", supplies: "Milk, paneer", due: 6800 },
  { name: "Oven & Crumb Bakery", supplies: "Bread, buns", due: 2400 },
  { name: "Malabar Bean Roasters", supplies: "Coffee beans", due: 0 },
]);
await StockPurchase.create([
  {
    ingredient: I["Milk"]._id,
    qty: 10,
    cost: 650,
    vendor: "Anand Dairy",
    date: ago(2),
  },
  {
    ingredient: I["Coffee beans"]._id,
    qty: 1,
    cost: 900,
    vendor: "Malabar Bean Roasters",
    date: ago(5),
  },
]);
await Wastage.create([
  { ingredient: I["Bread"]._id, qty: 4, reason: "Stale slices", date: ago(1) },
  { ingredient: I["Milk"]._id, qty: 0.5, reason: "Spilled", date: ago(3) },
]);
const staffDocs = await Staff.create([
  { name: "Arjun", job: "Chef", salary: 18000, paidMonths: [] },
  { name: "Meera", job: "Cashier", salary: 14000, paidMonths: [] },
  { name: "Kabir", job: "Waiter", salary: 12000, paidMonths: [] },
  { name: "Dev", job: "Waiter", salary: 10000, paidMonths: [] },
]);
const dayStr = (d) => ago(d).toISOString().slice(0, 10);
const attRows = [];
for (let d = 0; d < 5; d++) {
  attRows.push(
    { staff: staffDocs[0]._id, date: dayStr(d), status: "Present" },
    { staff: staffDocs[1]._id, date: dayStr(d), status: "Present" },
    {
      staff: staffDocs[2]._id,
      date: dayStr(d),
      status: d === 0 ? "Late" : "Present",
    },
    {
      staff: staffDocs[3]._id,
      date: dayStr(d),
      status: d % 2 === 0 ? "Leave" : "Present",
    },
  );
}
await Attendance.insertMany(attRows);
for (const role of ["owner", "manager", "cashier", "kitchen"])
  await User.create({
    username: role,
    role,
    password: await bcrypt.hash(role + "123", 10),
  });

console.log("Sample data added");
await mongoose.disconnect();
