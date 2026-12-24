import Card from '../components/Card.jsx';
import { useData } from '../api.js';

export default function Dashboard() {
  const [d] = useData('dashboard');
  if (!d) return null;
  const max = Math.max(...d.hours, 1);
  const kpis = [["Today's sale", d.sale, 'green'], ["Today's expense", d.spent, 'red'], ['Profit', d.profit, '']];
  return (
    <>
      <div className="grid">
        {kpis.map(([l, v, c]) => <Card key={l} label={l}><div className={'big ' + c}>₹{v}</div></Card>)}
      </div>
      <Card label="12 am to 11 pm" title="Hourly sales">
        <div className="bars">
          {d.hours.map((v, h) => <div key={h} title={`${h}:00  ₹${v}`} style={{ height: `${Math.max(v / max * 100, 3)}%` }} />)}
        </div>
      </Card>
      <div className="grid">
        <Card label="This month" title="Top items">
          {d.top.map(([n, q]) => <div className="line" key={n}>{n}<b>{q}</b></div>)}
        </Card>
        <Card label="Today" title="Payments">
          {Object.entries(d.pay).map(([n, v]) => <div className="line" key={n}>{n}<b>₹{v}</b></div>)}
        </Card>
        <Card label="This month" title="Report">
          <div className="line">Sales<b>₹{d.monthSale}</b></div>
          <div className="line">Expenses<b>₹{d.monthSpent}</b></div>
          <div className="line">Profit<b className="green">₹{d.monthSale - d.monthSpent}</b></div>
        </Card>
        <Card label="This month" title="Expenses by category">
          {d.cats.map(([n, v]) => <div className="line" key={n}>{n}<b>₹{v}</b></div>)}
        </Card>
        <Card label="Vendors" title="Total baaki"><div className="big red">₹{d.dues}</div></Card>
        <Card label="Staff today" title="Attendance"><div className="big">{d.present} / {d.staffTotal}</div></Card>
        <Card label="Alert" title="Low stock">
          {d.low.length === 0 && <p>All stock is healthy.</p>}
          {d.low.map(i => <div className="line red" key={i._id}>{i.name}<b>{+i.qty.toFixed(2)} {i.unit}</b></div>)}
        </Card>
      </div>
    </>
  );
}
