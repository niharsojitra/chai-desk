import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import Card from '../components/Card.jsx';

// Generates printable QR codes in the browser using the small `qrcode` library
export default function QrCodes() {
  const [count, setCount] = useState(12);
  const [codes, setCodes] = useState([]);

  useEffect(() => {
    const safeCount = Math.max(1, Math.min(30, Number(count) || 1));
    let active = true;
    Promise.all(
      Array.from({ length: safeCount }, async (_, idx) => {
        const table = idx + 1;
        const url = `${window.location.origin}/table/${table}`;
        const dataUrl = await QRCode.toDataURL(url, { width: 220, margin: 1 });
        return { table, url, dataUrl };
      })
    ).then(list => { if (active) setCodes(list); });
    return () => { active = false; };
  }, [count]);

  const printCards = list => {
    const w = window.open('', '', 'width=720,height=640');
    if (!w) return alert('Please allow pop-ups to print QR codes.');
    w.document.write(`<body style="font-family:sans-serif;padding:16px">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px">
        ${list.map(c => `
          <div style="border:2px solid #0e0f0c;border-radius:16px;padding:16px;text-align:center;page-break-inside:avoid">
            <div style="font-weight:800;font-size:18px">Chai Desk</div>
            <div style="font-size:14px;margin:4px 0 10px">Table ${c.table} · Scan to order</div>
            <img src="${c.dataUrl}" width="180" height="180" />
            <div style="font-size:10px;opacity:.6;margin-top:6px;word-break:break-all">${c.url}</div>
          </div>
        `).join('')}
      </div>
    </body>`);
    w.document.close();
    w.print();
  };

  return (
    <>
      <Card label="Owner only" title="Table QR Codes">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="row">
            <label htmlFor="qr-count"><small>Tables (1–30)</small></label>
            <input id="qr-count" type="number" min="1" max="30" value={count}
              onChange={e => setCount(e.target.value)} style={{ width: 90 }} />
          </div>
          <button className="main" onClick={() => printCards(codes)}>Print all</button>
        </div>
      </Card>

      <div className="grid">
        {codes.map(c => (
          <Card key={c.table} label="Scan to order" title={`Table ${c.table}`}>
            <div className="stack" style={{ alignItems: 'center' }}>
              <img src={c.dataUrl} alt={`QR code for table ${c.table}`} width="160" height="160" />
              <small style={{ textAlign: 'center', wordBreak: 'break-all' }}>{c.url}</small>
              <button onClick={() => printCards([c])}>Print</button>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
