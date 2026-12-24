import { useState } from 'react';
import Card from '../components/Card.jsx';
import { api, useData } from '../api.js';

const blank = { name: '', category: '', price: '', recipe: [] };

// Edit menu items and the ingredients each one uses (this drives automatic stock deduction)
export default function MenuEditor() {
  const [items, load] = useData('menu');
  const [stock] = useData('stock');
  const [f, setF] = useState(blank);
  const setLine = (i, k, v) => setF({ ...f, recipe: f.recipe.map((r, j) => (j === i ? { ...r, [k]: v } : r)) });
  const save = async e => {
    e.preventDefault();
    const recipe = f.recipe.filter(r => r.ingredient && r.qty > 0);
    await api(f._id ? `menu/${f._id}` : 'menu', f._id ? 'PUT' : 'POST', { ...f, recipe });
    setF(blank); load();
  };
  return (
    <Card label="Manage" title="Menu">
      <form className="stack" onSubmit={save}>
        <div className="row">
          <input placeholder="Name" required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
          <input placeholder="Category" required value={f.category} onChange={e => setF({ ...f, category: e.target.value })} />
          <input placeholder="Price" type="number" min="0" required value={f.price} onChange={e => setF({ ...f, price: e.target.value })} />
        </div>
        {f.recipe.map((r, i) => (
          <div className="row" key={i}>
            <select value={r.ingredient || ''} onChange={e => setLine(i, 'ingredient', e.target.value)}>
              <option value="">Ingredient…</option>{stock?.map(s => <option key={s._id} value={s._id}>{s.name} ({s.unit})</option>)}
            </select>
            <input placeholder="Qty used" type="number" step="any" min="0" value={r.qty || ''} onChange={e => setLine(i, 'qty', +e.target.value)} />
          </div>
        ))}
        <div className="row">
          <button type="button" onClick={() => setF({ ...f, recipe: [...f.recipe, {}] })}>+ Ingredient</button>
          <button className="main">{f._id ? 'Save item' : 'Add item'}</button>
          {f._id && <button type="button" onClick={() => setF(blank)}>Cancel</button>}
        </div>
      </form>
      {items?.map(i => {
        const isAvailable = i.available !== false;
        const toggle = () => api(`menu/${i._id}`, 'PUT', { available: !isAvailable }).then(load);
        return (
          <div className="line" key={i._id}>
            <span className="row">
              <span>{i.name} <small>{i.category} · ₹{i.price}</small></span>
              {!isAvailable && <span className="pill red">Unavailable</span>}
            </span>
            <span className="row">
              <button className={isAvailable ? 'on' : ''} onClick={toggle}>
                {isAvailable ? 'Available' : 'Unavailable'}
              </button>
              <button onClick={() => setF({ ...i, recipe: i.recipe.map(r => ({ ingredient: r.ingredient, qty: r.qty })) })}>Edit</button>
              <button onClick={() => confirm('Delete this item?') && api(`menu/${i._id}`, 'DELETE').then(load)}>Delete</button>
            </span>
          </div>
        );
      })}
    </Card>
  );
}
