import { useState } from 'react';
import Card from '../components/Card.jsx';
import { api, useData } from '../api.js';

export default function NewOrder() {
  const [menu] = useData('menu');
  const [cart, setCart] = useState({});
  const [table, setTable] = useState('1');
  const [note, setNote] = useState('');
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const change = (id, step) => setCart({ ...cart, [id]: Math.max((cart[id] || 0) + step, 0) });
  const picked = Object.entries(cart).filter(([, n]) => n > 0);
  const total = picked.reduce((s, [id, n]) => s + n * menu.find(i => i._id === id).price, 0);
  const available = menu?.filter(i => i.available !== false);
  const cats = ['All', ...new Set(available?.map(i => i.category))];
  const shown = available?.filter(i => (cat === 'All' || i.category === cat) && i.name.toLowerCase().includes(q.toLowerCase()));

  const send = async () => {
    await api('orders', 'POST', { table, note, lines: picked.map(([id, qty]) => ({ id, qty })) });
    setCart({}); setNote('');
  };
  return (
    <Card label="Waiter" title="New order">
      <div className="row">
        <label className="row">Table <input value={table} onChange={e => setTable(e.target.value)} size="3" /></label>
        <input placeholder="Search item…" value={q} onChange={e => setQ(e.target.value)} />
      </div>
      <div className="row tabs">{cats.map(c => <button key={c} className={c === cat ? 'main' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
      {shown?.map(i => (
        <div className="line" key={i._id}>
          <span>{i.name} <small>₹{i.price}</small></span>
          <span className="row"><button onClick={() => change(i._id, -1)}>−</button><b>{cart[i._id] || 0}</b><button onClick={() => change(i._id, 1)}>+</button></span>
        </div>
      ))}
      <input className="wide" placeholder="Note for kitchen (optional)" value={note} onChange={e => setNote(e.target.value)} maxLength="120" />
      <div className="line"><b>Total</b><b className="big">₹{total}</b></div>
      <button className="main" disabled={!picked.length} onClick={send}>Send to kitchen →</button>
    </Card>
  );
}
