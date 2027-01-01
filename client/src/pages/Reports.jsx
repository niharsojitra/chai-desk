import { useState } from 'react';
import Card from '../components/Card.jsx';
import { useData, API_URL } from '../api.js';

const currentMonth = () => new Date().toISOString().slice(0, 7);

// Owner-only monthly report with CSS bar chart and server-generated CSV export
export default function Reports() {
  const [month, setMonth] = useState(currentMonth());
  const [r] = useData(`reports?month=${month}`);

  // Download via fetch so the JWT stays in the Authorization header (not in the URL)
  const exportCsv = async () => {
    const res = await fetch(`${API_URL}/api/reports/export?month=${month}`, {
      headers: { Authorization: localStorage.token || '' },
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({ error: 'Export failed' }));
      return alert(data.error);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chai-desk-report-${month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const maxDay = r ? Math.max(...r.dailySales.map(d => d.total), 1) : 1;

  return (
    <>
      <Card label="Owner only" title="Monthly Reports">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="row">
            <label htmlFor="report-month"><small>Month</small></label>
            <input id="report-month" type="month" value={month}
              onChange={e => e.target.value && setMonth(e.target.value)} />
          </div>
          <button className="main" onClick={exportCsv}>Export CSV</button>
        </div>
      </Card>

      {r && (
        <>
          <div className="grid">
            <Card label="Sales"><div className="big green">₹{r.sales}</div></Card>
            <Card label="Expenses"><div className="big red">₹{r.expenses}</div></Card>
            <Card label="Profit"><div className={'big ' + (r.profit >= 0 ? 'green' : 'red')}>₹{r.profit}</div></Card>
            <Card label="Paid bills"><div className="big">{r.orderCount}</div></Card>
          </div>

          <Card label={r.month} title="Sales per day">
            <div className="bars">
              {r.dailySales.map(d => (
                <div key={d.date} title={`${d.date}: ₹${d.total}`}
                  style={{ height: `${d.total > 0 ? Math.max(d.total / maxDay * 100, 4) : 2}%` }} />
              ))}
            </div>
            <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}>
              <small>Day 1</small>
              <small>Day {r.dailySales.length}</small>
            </div>
          </Card>

          <div className="grid">
            <Card label="Best-selling" title="Items">
              {r.topItems.length === 0 && <p>No sales this month.</p>}
              {r.topItems.map(i => (
                <div className="line" key={i.name}>
                  <span>{i.name} <small>₹{i.revenue}</small></span>
                  <b>{i.qty}</b>
                </div>
              ))}
            </Card>

            <Card label="Sales" title="By payment type">
              {Object.entries(r.byPayment).map(([k, v]) => (
                <div className="line" key={k}><span>{k}</span><b>₹{v}</b></div>
              ))}
            </Card>

            <Card label="Expenses" title="By category">
              {r.byCategory.length === 0 && <p>No expenses this month.</p>}
              {r.byCategory.map(c => (
                <div className="line" key={c.category}><span>{c.category}</span><b>₹{c.amount}</b></div>
              ))}
            </Card>
          </div>
        </>
      )}
    </>
  );
}
