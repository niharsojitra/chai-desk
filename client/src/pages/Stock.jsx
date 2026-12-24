import { useState } from 'react';
import Card from '../components/Card.jsx';
import Manage from './Manage.jsx';
import { api, useData } from '../api.js';

const today = () => new Date().toISOString().slice(0, 10);

// Stock screen: existing Manage table + low-stock list + purchase & wastage logs
export default function Stock() {
  const [stock, loadStock] = useData('stock');
  const [purchases, loadPurchases] = useData('stock-logs/purchases');
  const [wastage, loadWastage] = useData('stock-logs/wastage');
  const [vendors] = useData('vendors');

  const [pForm, setPForm] = useState({ ingredient: '', qty: '', cost: '', vendor: '', date: today() });
  const [wForm, setWForm] = useState({ ingredient: '', qty: '', reason: '', date: today() });

  const lowItems = stock?.filter(i => i.qty <= i.low) || [];

  const savePurchase = async e => {
    e.preventDefault();
    await api('stock-logs/purchases', 'POST', {
      ...pForm,
      qty: Number(pForm.qty),
      cost: Number(pForm.cost),
    });
    setPForm({ ingredient: '', qty: '', cost: '', vendor: '', date: today() });
    loadStock();
    loadPurchases();
  };

  const saveWastage = async e => {
    e.preventDefault();
    await api('stock-logs/wastage', 'POST', {
      ...wForm,
      qty: Number(wForm.qty),
    });
    setWForm({ ingredient: '', qty: '', reason: '', date: today() });
    loadStock();
    loadWastage();
  };

  return (
    <>
      <Manage name="stock" />

      <Card label="Alerts" title={`Low stock (${lowItems.length})`} className={lowItems.length ? 'late' : ''}>
        {lowItems.length === 0 && <p>All ingredients are above their low level.</p>}
        <div className="row">
          {lowItems.map(i => (
            <span className="pill red" key={i._id}>
              {i.name}: {i.qty} {i.unit} <small>(low ≤ {i.low})</small>
            </span>
          ))}
        </div>
      </Card>

      <Card label="Adds stock & expense" title="Stock purchases">
        <form className="row" onSubmit={savePurchase}>
          <select required value={pForm.ingredient} onChange={e => setPForm({ ...pForm, ingredient: e.target.value })}>
            <option value="">Ingredient…</option>
            {stock?.map(s => <option key={s._id} value={s._id}>{s.name} ({s.unit})</option>)}
          </select>
          <input type="number" step="any" min="0.001" required placeholder="Qty"
            value={pForm.qty} onChange={e => setPForm({ ...pForm, qty: e.target.value })} />
          <input type="number" step="any" min="0" required placeholder="Cost ₹"
            value={pForm.cost} onChange={e => setPForm({ ...pForm, cost: e.target.value })} />
          <input list="vendor-list" placeholder="Vendor (optional)"
            value={pForm.vendor} onChange={e => setPForm({ ...pForm, vendor: e.target.value })} />
          <datalist id="vendor-list">
            {vendors?.map(v => <option key={v._id} value={v.name} />)}
          </datalist>
          <input type="date" value={pForm.date} onChange={e => setPForm({ ...pForm, date: e.target.value })} />
          <button className="main">Record purchase</button>
        </form>
        {purchases?.length === 0 && <p><small>No purchases recorded yet.</small></p>}
        {purchases?.map(p => (
          <div className="line" key={p._id}>
            <span>
              <b>{p.ingredient?.name || 'Deleted ingredient'}</b> · +{p.qty} {p.ingredient?.unit || ''}
              {p.vendor ? ` · ${p.vendor}` : ''}
            </span>
            <span className="row">
              <small>{new Date(p.date).toLocaleDateString()}</small>
              <b>₹{p.cost}</b>
            </span>
          </div>
        ))}
      </Card>

      <Card label="Reduces stock" title="Wastage">
        <form className="row" onSubmit={saveWastage}>
          <select required value={wForm.ingredient} onChange={e => setWForm({ ...wForm, ingredient: e.target.value })}>
            <option value="">Ingredient…</option>
            {stock?.map(s => <option key={s._id} value={s._id}>{s.name} ({s.qty} {s.unit})</option>)}
          </select>
          <input type="number" step="any" min="0.001" required placeholder="Qty"
            value={wForm.qty} onChange={e => setWForm({ ...wForm, qty: e.target.value })} />
          <input required placeholder="Reason (e.g. spilled, expired)"
            value={wForm.reason} onChange={e => setWForm({ ...wForm, reason: e.target.value })} />
          <input type="date" value={wForm.date} onChange={e => setWForm({ ...wForm, date: e.target.value })} />
          <button className="main">Record wastage</button>
        </form>
        {wastage?.length === 0 && <p><small>No wastage recorded yet.</small></p>}
        {wastage?.map(w => (
          <div className="line" key={w._id}>
            <span>
              <b>{w.ingredient?.name || 'Deleted ingredient'}</b> · −{w.qty} {w.ingredient?.unit || ''}
              {' · '}{w.reason}
            </span>
            <small>{new Date(w.date).toLocaleDateString()}</small>
          </div>
        ))}
      </Card>
    </>
  );
}
