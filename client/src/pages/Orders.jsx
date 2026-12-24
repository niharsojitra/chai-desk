import { useEffect, useState } from 'react';
import Card from '../components/Card.jsx';
import { api, useData } from '../api.js';
import { printBill } from '../utils/printBill.js';

const round2 = n => Math.round(n * 100) / 100;

// Preview only — the server always recomputes subtotal, discount, GST and total on payment
function previewBill(o, disc, gstPercent) {
  const subtotal = round2(o.lines.reduce((s, l) => s + l.price * l.qty, 0));
  const type = disc?.type || 'none';
  const val = type === 'none' ? 0 : Math.max(0, Number(disc?.value) || 0);
  const rawDisc = type === 'flat' ? Math.min(val, subtotal) : type === 'percent' ? subtotal * (Math.min(val, 100) / 100) : 0;
  const discount = round2(rawDisc);
  const taxable = Math.max(0, subtotal - discount);
  const tax = round2(taxable * (gstPercent / 100));
  return { subtotal, discount, gstPercent, tax, total: round2(taxable + tax) };
}

// One page, two modes: kitchen screen (default) and billing screen
export default function Orders({ billing }) {
  const [orders, load] = useData('orders');
  const [day, loadDay] = useData(billing ? 'orders/closing' : 'orders');
  const [settings] = useData(billing ? 'settings' : 'orders');
  const [discounts, setDiscounts] = useState({});
  const [lastPaid, setLastPaid] = useState(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);

  const gstPercent = billing ? settings?.gstPercent || 0 : 0;
  const list = orders?.filter(o => (billing ? !o.payment : o.status !== 'served'));
  const act = (path, body) => api(path, 'PATCH', body).then(() => { load(); if (billing) loadDay(); });

  const setDisc = (id, patch) => setDiscounts(d => ({ ...d, [id]: { type: 'none', value: '', ...d[id], ...patch } }));
  const pay = async (o, payment) => {
    const disc = discounts[o._id] || { type: 'none', value: 0 };
    const paid = await api(`orders/${o._id}/pay`, 'PATCH', {
      payment,
      discountType: disc.type,
      discountValue: disc.type === 'none' ? 0 : Number(disc.value || 0),
    });
    setLastPaid(paid);
    load();
    loadDay();
  };

  return (
    <>
      {billing && day?.by && (
        <Card label="Day closing" title={`Today ₹${round2(day.total)}`}>
          <div className="row">
            {Object.entries(day.by).map(([k, v]) => <span className="pill" key={k}>{k} <b>₹{round2(v)}</b></span>)}
            <span className="pill">{day.count} bills</span>
            <span className="pill">GST {gstPercent}%</span>
          </div>
        </Card>
      )}
      {billing && lastPaid && (
        <Card label="Last paid" title={`Bill #${lastPaid.billNo} · ₹${lastPaid.total}`}>
          <div className="row">
            <span className="pill">Table {lastPaid.table}</span>
            <span className="pill">{lastPaid.payment}</span>
            <button className="main" onClick={() => printBill(lastPaid)}>Print bill #{lastPaid.billNo}</button>
            <button onClick={() => setLastPaid(null)}>Dismiss</button>
          </div>
        </Card>
      )}
      <div className="grid">
        {list?.length === 0 && <p>No pending orders.</p>}
        {list?.map(o => {
          const mins = Math.floor((now - new Date(o.createdAt)) / 60000);
          const disc = discounts[o._id] || { type: 'none', value: '' };
          const bill = billing ? previewBill(o, disc, gstPercent) : null;
          return (
            <Card key={o._id} label={billing ? 'Bill' : `${o.status} · ${mins} min`} title={'Table ' + o.table}
              className={!billing && mins > 15 ? 'late' : o.status === 'ready' ? 'ready' : ''}>
              {o.source === 'customer' && <div style={{ marginBottom: 6 }}><span className="pill">Customer</span></div>}
              {o.lines.map((l, i) => <div className="line" key={i}>{l.name} × {l.qty}{billing && <b>₹{l.price * l.qty}</b>}</div>)}
              {o.note && <p className="note">📝 {o.note}</p>}
              {billing && (
                <div className="stack">
                  <div className="row">
                    <select value={disc.type} onChange={e => setDisc(o._id, { type: e.target.value, value: '' })}>
                      <option value="none">No discount</option>
                      <option value="flat">Discount ₹</option>
                      <option value="percent">Discount %</option>
                    </select>
                    {disc.type !== 'none' && (
                      <input type="number" min="0" max={disc.type === 'percent' ? 100 : undefined} step="any"
                        placeholder={disc.type === 'flat' ? 'Amount ₹' : 'Percent %'}
                        value={disc.value} onChange={e => setDisc(o._id, { value: e.target.value })} />
                    )}
                  </div>
                  <small>
                    Subtotal ₹{bill.subtotal}
                    {bill.discount > 0 ? ` · Disc -₹${bill.discount}` : ''}
                    {bill.tax > 0 ? ` · GST ${gstPercent}% ₹${bill.tax}` : ''}
                  </small>
                  <div className="big">₹{bill.total}</div>
                </div>
              )}
              <div className="row">
                {billing
                  ? <>{['Cash', 'UPI', 'Card'].map(p => <button key={p} onClick={() => pay(o, p)}>{p}</button>)}
                      <button onClick={() => printBill({ ...o, ...bill })}>🖨</button></>
                  : <button className="main" onClick={() => act(`orders/${o._id}/status`, { status: o.status === 'new' ? 'ready' : 'served' })}>Mark {o.status === 'new' ? 'ready' : 'served'}</button>}
                {o.status === 'new' && localStorage.role !== 'kitchen' && <button onClick={() => confirm('Cancel this order?') && act(`orders/${o._id}/cancel`)}>Cancel</button>}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
