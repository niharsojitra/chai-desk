import { useRef, useState } from "react";
import { api } from "../api.js";

const roles = [
  ["owner", "👑", "Sab kuch"],
  ["manager", "🧾", "Orders · stock · staff"],
  ["cashier", "💳", "Billing · closing"],
  ["kitchen", "🍳", "Sirf orders"],
];

export default function Login() {
  const [user, setUser] = useState("");
  const pass = useRef();
  const submit = async (e) => {
    e.preventDefault();
    const d = await api(
      "login",
      "POST",
      Object.fromEntries(new FormData(e.target)),
    );
    localStorage.token = d.token;
    localStorage.role = d.role;
    location.reload();
  };
  return (
    <div className="login">
      <div className="brand">
        <h1>☕ Chai Desk</h1>
        <small>Café management system</small>
      </div>
      <div className="card">
        <small>Step 1</small>
        <h2>Choose your role</h2>
        <div className="roles">
          {roles.map(([r, icon, sub]) => (
            <button
              key={r}
              type="button"
              className={user === r ? "on" : ""}
              onClick={() => {
                setUser(r);
                pass.current.focus();
              }}
            >
              <span>{icon}</span>
              <b>{r}</b>
              <small>{sub}</small>
            </button>
          ))}
        </div>
        <small>Step 2</small>
        <form className="stack" onSubmit={submit}>
          <input
            name="username"
            placeholder="Username"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            required
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            ref={pass}
            required
          />
          <button className="main">Log in →</button>
        </form>
      </div>
    </div>
  );
}
