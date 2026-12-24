const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const money = n => Number(n || 0).toFixed(2).replace(/\.00$/, '');

// Opens a small printable receipt window for both live billing and history reprints
export function printBill(o) {
  const w = window.open('', '', 'width=340,height=560');
  if (!w) return alert('Please allow pop-ups to print bills.');

  const subtotal = o.subtotal ?? o.lines.reduce((s, l) => s + l.price * l.qty, 0);
  const discount = o.discount || 0;
  const tax = o.tax || 0;
  const gstPercent = o.gstPercent || 0;
  const when = o.paidAt ? new Date(o.paidAt).toLocaleString() : '';

  w.document.write(`<body style="font-family:monospace;padding:12px">
    <h3>Chai Desk</h3>
    ${o.billNo ? `<div><b>Bill #${esc(o.billNo)}</b></div>` : ''}
    <div>Table ${esc(o.table)}</div>
    ${when ? `<div>${esc(when)}</div>` : ''}
    ${o.payment ? `<div>Paid by ${esc(o.payment)}</div>` : ''}
    <hr>
    ${o.lines.map(l => `<div>${esc(l.name)} × ${l.qty} — ₹${money(l.price * l.qty)}</div>`).join('')}
    <hr>
    <div>Subtotal: ₹${money(subtotal)}</div>
    ${discount > 0 ? `<div>Discount: -₹${money(discount)}</div>` : ''}
    ${tax > 0 ? `<div>GST (${esc(gstPercent)}%): ₹${money(tax)}</div>` : ''}
    <div style="margin-top:6px"><b>Total: ₹${money(o.total)}</b></div>
    <p>Thank you!</p>
  </body>`);
  w.document.close();
  w.print();
}
