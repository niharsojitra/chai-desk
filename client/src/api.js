import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

export const API_URL = import.meta.env.VITE_API_URL || '';

export async function api(path, method = 'GET', body) {
  const res = await fetch(`${API_URL}/api/${path}`, {
    method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', Authorization: localStorage.token || '' },
  });
  const data = await res.json();
  if (res.status === 401 && path !== 'login') { localStorage.clear(); location.reload(); }
  if (!res.ok) { alert(data.error); throw new Error(data.error); }
  return data;
}

// Loads data, and reloads it whenever the server announces an order change
export function useData(path) {
  const [data, setData] = useState();
  const load = () => api(path).then(setData);
  useEffect(() => { load(); const s = io(API_URL || undefined); s.on('orders', load); return () => s.close(); }, [path]);
  return [data, load];
}