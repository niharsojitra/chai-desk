import { useEffect, useState } from 'react';
import Card from '../components/Card.jsx';
import { api } from '../api.js';
import { printBill } from '../utils/printBill.js';

const blank = { from: '', to: '', payment: '', table: '', billNo: '' };

// Owner & manager page: paid orders with filters, bill search, pagination (20/page) and reprint
export default function History() {
  const [filters, setFilters] = useState(blank);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });

  const load = async (f = filters, p = page) => {
    const params = new URLSearchParams({ page: String(p) });
    for (const [k, v] of Object.entries(f)) if (v.trim()) params.set(k, v.trim());
    const res = await api('orders/history?' + params.toString());
    setData(res);
  };

  useEffect(() => { load(filters, page); }, [page]);

  const apply = e => {
    e.preventDefault();
    setPage(1);
    load(filters, 1);
  };

  const clear = () => {
    setFilters(blank);
    setPage(1);
    load(blank, 1);
  };

  return (
    <Card label="Owner & manager" title="Order History">
      <form className="row" onSubmit={apply}>
        <input type="date" title="From date" value={filters.from}
          onChange={e => setFilters({ ...filters, from: e.target.value })} />
        <input type="date" title="To date" value={filters.to}
          onChange={e => setFilters({ ...filters, to: e.target.value })} />
        <select value={filters.payment} onChange={e => setFilters({ ...filters, payment: e.target.value })}>
          <option value="">All payments</option>
          <option value="Cash">Cash</option>
          <option value="UPI">UPI</option>
          <option value="Card">Card</option>
        </select>
        <input placeholder="Table" value={filters.table} style={{ width: 90 }}
          onChange={e => setFilters({ ...filters, table: e.target.value })} />
        <input placeholder="Bill #" type="number" min="1" value={filters.billNo} style={{ width: 100 }}
          onChange={e => setFilters({ ...filters, billNo: e.target.value })} />
        <button className="main">Filter</button>
        <button type="button" onClick={clear}>Clear</button>
      </form>

      <div className="tabs">
        <small>{data.total} paid orders · Page {data.page} of {data.pages}</small>
      </div>

      {data.items.length === 0 && <p>No paid orders match your filters.</p>}
      {data.items.map(o => (
        <div className="line" key={o._id}>
          <div className="stack" style={{ gap: 2 }}>
            <span className="row">
              <b>Bill #{o.billNo ?? '—'}</b>
              <span className="pill">Table {o.table}</span>
              <span className="pill">{o.payment}</span>
            </span>
            <small>
              {new Date(o.paidAt).toLocaleString()}
              {' · '}Subtotal ₹{o.subtotal ?? o.total}
              {o.discount > 0 ? ` · Disc -₹${o.discount}` : ''}
              {o.tax > 0 ? ` · GST (${o.gstPercent}%) ₹${o.tax}` : ''}
            </small>
          </div>
          <span className="row">
            <b>₹{o.total}</b>
            <button onClick={() => printBill(o)}>Reprint bill</button>
          </span>
        </div>
      ))}

      {data.pages > 1 && (
        <div className="row" style={{ marginTop: 14, justifyContent: 'space-between' }}>
          <button disabled={data.page <= 1} onClick={() => setPage(p => p - 1)}>Prev</button>
          <small>Page {data.page} / {data.pages}</small>
          <button disabled={data.page >= data.pages} onClick={() => setPage(p => p + 1)}>Next</button>
        </div>
      )}
    </Card>
  );
}
