import { useState } from 'react';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import NewOrder from './pages/NewOrder.jsx';
import Orders from './pages/Orders.jsx';
import MenuEditor from './pages/MenuEditor.jsx';
import Manage from './pages/Manage.jsx';
import Users from './pages/Users.jsx';
import History from './pages/History.jsx';
import Settings from './pages/Settings.jsx';
import Stock from './pages/Stock.jsx';
import Staff from './pages/Staff.jsx';
import Reports from './pages/Reports.jsx';
import QrCodes from './pages/QrCodes.jsx';
import TableOrder from './pages/TableOrder.jsx';

const access = {
  owner: ['dashboard', 'order', 'kitchen', 'billing', 'history', 'menu', 'stock', 'expenses', 'vendors', 'staff', 'reports', 'qr', 'users', 'settings'],
  manager: ['order', 'kitchen', 'history', 'menu', 'stock', 'expenses', 'vendors', 'staff'],
  cashier: ['order', 'billing'],
  kitchen: ['kitchen'],
};

export default function App() {
  const tabs = access[localStorage.role];
  const [tab, setTab] = useState(tabs?.[0]);

  // Public QR route: /table/:number does not require login
  const qrMatch = window.location.pathname.match(/^\/table\/(\d+)$/);
  if (qrMatch) return <TableOrder table={qrMatch[1]} />;
  if (!tabs) return <Login />;

  const pages = {
    dashboard: <Dashboard />, order: <NewOrder />,
    kitchen: <Orders key="k" />, billing: <Orders key="b" billing />, menu: <MenuEditor />,
    stock: <Stock />, staff: <Staff />, reports: <Reports />, qr: <QrCodes />,
    history: <History />, users: <Users />, settings: <Settings />,
  };
  return (
    <div className="shell">
      <aside>
        <div className="logo">☕ Chai Desk</div>
        {tabs.map(t => <button key={t} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}
        <button className="out" onClick={() => { localStorage.clear(); location.reload(); }}>Log out ({localStorage.role})</button>
      </aside>
      <main>{pages[tab] || <Manage key={tab} name={tab} />}</main>
    </div>
  );
}
