import { useEffect, useState } from "react";
import { API_URL } from "../api.js";
import Card from "../components/Card.jsx";

// Public customer ordering page shown at /table/:number (no login required)
export default function TableOrder({ table }) {
  const tableNum = Number(table);
  const validTable =
    Number.isInteger(tableNum) && tableNum >= 1 && tableNum <= 30;

  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState({});
  const [note, setNote] = useState("");
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [placed, setPlaced] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/public/menu`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setMenu(data);
      });
  }, []);

  const change = (id, step) => {
    const next = Math.max(0, Math.min(10, (cart[id] || 0) + step));
    setCart({ ...cart, [id]: next });
  };

  const picked = Object.entries(cart).filter(([, n]) => n > 0);
  const total = picked.reduce((s, [id, n]) => {
    const item = menu.find((i) => i._id === id);
    return s + (item ? n * item.price : 0);
  }, 0);
  const cats = ["All", ...new Set(menu.map((i) => i.category))];
  const shown = menu.filter(
    (i) =>
      (cat === "All" || i.category === cat) &&
      i.name.toLowerCase().includes(q.toLowerCase()),
  );

  const placeOrder = async () => {
    setBusy(true);
    try {
      const res = await fetch(`${API_URL}/api/public/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          table: tableNum,
          note,
          lines: picked.map(([id, qty]) => ({ id, qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) return alert(data.error || "Could not place order");
      setPlaced(data);
      setCart({});
      setNote("");
    } finally {
      setBusy(false);
    }
  };

  if (!validTable) {
    return (
      <main style={{ margin: "auto" }}>
        <Card label="Invalid QR" title="Table not found">
          <p>Please scan a valid table QR code (tables 1–30).</p>
        </Card>
      </main>
    );
  }

  return (
    <main style={{ margin: "auto", maxWidth: 680 }}>
      <div className="brand" style={{ marginBottom: 16 }}>
        <h1>☕ Chai Desk</h1>
        <span className="pill">Table {tableNum}</span>
      </div>

      {placed ? (
        <Card
          label="Order received"
          title={`Sent to kitchen · Table ${placed.table}`}
          className="ready"
        >
          {placed.lines.map((l, i) => (
            <div className="line" key={i}>
              <span>
                {l.name} × {l.qty}
              </span>
              <b>₹{l.price * l.qty}</b>
            </div>
          ))}
          <div className="big">Total ₹{placed.total}</div>
          <p>
            <small>
              Your order is being prepared. Pay at the counter when done.
            </small>
          </p>
          <button className="main" onClick={() => setPlaced(null)}>
            Order more
          </button>
        </Card>
      ) : (
        <Card label="Self order" title="Menu">
          <input
            className="wide"
            placeholder="Search item…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="row tabs">
            {cats.map((c) => (
              <button
                key={c}
                className={c === cat ? "main" : ""}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
          {shown.length === 0 && <p>No items available.</p>}
          {shown.map((i) => (
            <div className="line" key={i._id}>
              <span>
                {i.name} <small>₹{i.price}</small>
              </span>
              <span className="row">
                <button onClick={() => change(i._id, -1)}>−</button>
                <b>{cart[i._id] || 0}</b>
                <button onClick={() => change(i._id, 1)}>+</button>
              </span>
            </div>
          ))}
          <input
            className="wide"
            placeholder="Note for kitchen (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength="120"
          />
          <div className="line">
            <b>Total</b>
            <b className="big">₹{total}</b>
          </div>
          <button
            className="main wide"
            disabled={!picked.length || busy}
            onClick={placeOrder}
          >
            {busy ? "Placing order…" : "Place order"}
          </button>
        </Card>
      )}
    </main>
  );
}
