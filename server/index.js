import http from "http";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import { initSocket } from "./config/socket.js";
import { Ingredient, Expense, Vendor } from "./models/index.js";
import authRoutes from "./routes/authRoutes.js";
import menuRoutes from "./routes/menuRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import stockLogRoutes from "./routes/stockLogRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";
import crudRoutes from "./routes/crudRoutes.js";

// Refuse to start without a strong secret so login tokens cannot be easily forged
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 20) {
  console.error(
    "Error: JWT_SECRET must be set and at least 20 characters long.",
  );
  process.exit(1);
}

const app = express();

app.use(
  cors({
    origin: ["https://chai-desk-1.onrender.com", "http://localhost:5173"],
    credentials: true,
  }),
);

const server = http.createServer(app);
initSocket(server);
app.use(express.json());

app.get("/api/health", (req, res) =>
  res.json({ message: "Server is working" }),
);
app.use("/api", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/users", userRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/stock-logs", stockLogRoutes);
app.use("/api/stock", crudRoutes(Ingredient));
app.use("/api/expenses", crudRoutes(Expense));
app.use("/api/vendors", crudRoutes(Vendor));
app.use("/api/staff", staffRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/public", publicRoutes);

await connectDB();
server.listen(process.env.PORT, () =>
  console.log(`Server on http://localhost:${process.env.PORT}`),
);
