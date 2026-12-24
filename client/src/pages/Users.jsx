import { useState } from 'react';
import Card from '../components/Card.jsx';
import { api, useData } from '../api.js';

const roles = ['owner', 'manager', 'cashier', 'kitchen'];
const blank = { username: '', password: '', role: 'cashier' };

// Owner-only page to manage login accounts
export default function Users() {
  const [users, load] = useData('users');
  const [form, setForm] = useState(blank);
  const [resetId, setResetId] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const create = async e => {
    e.preventDefault();
    await api('users', 'POST', form);
    setForm(blank);
    load();
  };

  const updatePassword = async e => {
    e.preventDefault();
    await api(`users/${resetId}/password`, 'PUT', { password: newPassword });
    setResetId(null);
    setNewPassword('');
    load();
  };

  const remove = u => {
    if (confirm(`Delete user "${u.username}"?`)) {
      api(`users/${u._id}`, 'DELETE').then(load);
    }
  };

  return (
    <Card label="Owner only" title="Users">
      <form className="row" onSubmit={create}>
        <input placeholder="Username" required minLength={3} value={form.username}
          onChange={e => setForm({ ...form, username: e.target.value })} />
        <input placeholder="Password" type="password" required minLength={6} value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })} />
        <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
          {roles.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <button className="main">Add user</button>
      </form>

      {users?.map(u => (
        <div className="line" key={u._id}>
          <span className="row">
            <b>{u.username}</b>
            <span className="pill">{u.role}</span>
          </span>

          {resetId === u._id ? (
            <form className="row" onSubmit={updatePassword}>
              <input placeholder="New password" type="password" required minLength={6}
                value={newPassword} onChange={e => setNewPassword(e.target.value)} />
              <button className="main">Save</button>
              <button type="button" onClick={() => { setResetId(null); setNewPassword(''); }}>Cancel</button>
            </form>
          ) : (
            <span className="row">
              <button onClick={() => { setResetId(u._id); setNewPassword(''); }}>Change password</button>
              <button onClick={() => remove(u)}>Delete</button>
            </span>
          )}
        </div>
      ))}
    </Card>
  );
}
