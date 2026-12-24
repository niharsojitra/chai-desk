import { useState } from 'react';
import Card from '../components/Card.jsx';
import { api, useData } from '../api.js';

const currentMonth = () => new Date().toISOString().slice(0, 7);
const blank = { name: '', job: '', salary: '' };

// Staff management with daily Attendance records, monthly counts, and salary-paid toggle
export default function Staff() {
  const [month, setMonth] = useState(currentMonth());
  const [rows, load] = useData(`staff?month=${month}`);
  const [form, setForm] = useState(blank);

  const save = async e => {
    e.preventDefault();
    const payload = { name: form.name, job: form.job, salary: Number(form.salary) };
    await api(form._id ? `staff/${form._id}` : 'staff', form._id ? 'PUT' : 'POST', payload);
    setForm(blank);
    load();
  };

  const mark = (id, status) => api(`staff/${id}/attendance`, 'POST', { status }).then(load);
  const togglePaid = s => api(`staff/${s._id}/salary-paid`, 'PATCH', { month, paid: !s.salaryPaid }).then(load);
  const remove = s => confirm(`Delete "${s.name}"?`) && api(`staff/${s._id}`, 'DELETE').then(load);

  const totalSalary = rows?.reduce((sum, r) => sum + r.salary, 0) || 0;

  return (
    <Card label="Manage" title="Staff">
      <div className="total">
        <small>Monthly salaries ({month})</small>
        <b>₹{totalSalary}</b>
      </div>

      <div className="row" style={{ marginBottom: 12 }}>
        <label htmlFor="att-month"><small>Month</small></label>
        <input id="att-month" type="month" value={month} onChange={e => e.target.value && setMonth(e.target.value)} />
      </div>

      <form className="row" onSubmit={save}>
        <input placeholder="Name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Job" required value={form.job} onChange={e => setForm({ ...form, job: e.target.value })} />
        <input placeholder="Salary" type="number" min="0" step="any" required value={form.salary}
          onChange={e => setForm({ ...form, salary: e.target.value })} />
        <button className="main">{form._id ? 'Save' : 'Add'}</button>
        {form._id && <button type="button" onClick={() => setForm(blank)}>Cancel</button>}
      </form>

      {rows?.map(r => (
        <div className="line" key={r._id}>
          <div className="stack" style={{ gap: 4 }}>
            <span><b>{r.name}</b> · {r.job} · ₹{r.salary}</span>
            <span className="row">
              <span className="pill">Present {r.counts.Present}</span>
              <span className="pill">Late {r.counts.Late}</span>
              <span className="pill">Leave {r.counts.Leave}</span>
              {r.salaryPaid && <span className="pill green">Salary paid</span>}
            </span>
          </div>
          <span className="row">
            {['Present', 'Late', 'Leave'].map(status => (
              <button key={status} className={r.today === status ? 'on' : ''} onClick={() => mark(r._id, status)}>
                {status}
              </button>
            ))}
            <button className={r.salaryPaid ? 'on' : ''} onClick={() => togglePaid(r)}>
              {r.salaryPaid ? 'Paid' : 'Mark paid'}
            </button>
            <button onClick={() => setForm({ _id: r._id, name: r.name, job: r.job, salary: r.salary })}>Edit</button>
            <button onClick={() => remove(r)}>Delete</button>
          </span>
        </div>
      ))}
    </Card>
  );
}
