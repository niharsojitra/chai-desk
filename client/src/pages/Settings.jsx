import { useEffect, useState } from 'react';
import Card from '../components/Card.jsx';
import { api } from '../api.js';

// Owner-only page to configure café-wide GST percentage
export default function Settings() {
  const [gstPercent, setGstPercent] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api('settings').then(s => setGstPercent(String(s.gstPercent ?? 0)));
  }, []);

  const save = async e => {
    e.preventDefault();
    const res = await api('settings', 'PUT', { gstPercent: Number(gstPercent) });
    setGstPercent(String(res.gstPercent));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <Card label="Owner only" title="Settings">
      <form className="row" onSubmit={save}>
        <label htmlFor="gst">GST %</label>
        <input id="gst" type="number" min="0" max="100" step="any" required
          value={gstPercent} onChange={e => setGstPercent(e.target.value)} />
        <button className="main">Save</button>
        {saved && <span className="pill green">Saved</span>}
      </form>
      <p><small>Applied automatically on the server when taking payment for new bills.</small></p>
    </Card>
  );
}
