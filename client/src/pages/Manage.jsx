import { useState } from 'react';
import Card from '../components/Card.jsx';
import { api, useData } from '../api.js';

const fields = {
  stock: ['name', 'qty', 'unit', 'low'],
  expenses: ['title', 'category', 'amount'],
  vendors: ['name', 'supplies', 'due'],
  staff: ['name', 'job', 'salary', 'attendance'],
};
const numeric = ['qty', 'low', 'amount', 'due', 'salary'];
const totalOf = { expenses: ['amount', 'Total spent'], vendors: ['due', 'Total baaki'], staff: ['salary', 'Monthly salaries'] };

// Add / edit / delete table used by stock, expenses, vendors and staff
export default function Manage({ name }) {
  const [rows, load] = useData(name);
  const [form, setForm] = useState({});
  const quick = (r, patch) => api(`${name}/${r._id}`, 'PUT', patch).then(load);
  const save = async e => {
    e.preventDefault();
    await api(form._id ? `${name}/${form._id}` : name, form._id ? 'PUT' : 'POST', form);
    setForm({}); load();
  };
  const [key, text] = totalOf[name] || [];
  return (
    <Card label="Manage" title={name[0].toUpperCase() + name.slice(1)}>
      {key && <div className="total"><small>{text}</small><b>₹{rows?.reduce((s, r) => s + r[key], 0) || 0}</b></div>}
      <form className="row" onSubmit={save}>
        {fields[name].map(f => (
          <input key={f} placeholder={f} required value={form[f] ?? ''} step="any"
            type={numeric.includes(f) ? 'number' : 'text'} onChange={e => setForm({ ...form, [f]: e.target.value })} />
        ))}
        <button className="main">{form._id ? 'Save' : 'Add'}</button>
      </form>
      {rows?.map(r => (
        <div className="line" key={r._id}>
          <span>
            {fields[name].map(f => r[f]).join(' · ')}
            {name === 'stock' && <div className={'meter' + (r.qty <= r.low ? ' low' : '')}><i style={{ width: `${Math.min(r.qty / (r.low * 4) * 100, 100)}%` }} /></div>}
          </span>
          <span className="row">
            {name === 'staff' && ['Present', 'Late', 'Leave'].map(a => <button key={a} className={r.attendance === a ? 'on' : ''} onClick={() => quick(r, { attendance: a })}>{a}</button>)}
            {name === 'vendors' && r.due > 0 && <button onClick={() => quick(r, { due: 0 })}>Mark paid</button>}
            <button onClick={() => setForm(r)}>Edit</button>
            <button onClick={() => confirm('Delete this?') && api(`${name}/${r._id}`, 'DELETE').then(load)}>Delete</button>
          </span>
        </div>
      ))}
    </Card>
  );
}
