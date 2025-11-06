import React, { useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.post("/auth/login", { email, password });
      onLogin(res.data.user);
      nav("/");
    } catch (err) {
      alert(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "72vh",
      }}
    >
      <div className="auth panel">
        <h2>Welcome back</h2>
        <div className="kv" style={{ marginBottom: 12 }}>
          Sign in to your Collab Editor account
        </div>
        <form onSubmit={submit}>
          <input
            className="input"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="input"
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 8,
            }}
          >
            <div style={{ display: "flex", gap: 8 }}>
              <label style={{ color: "var(--muted)", fontSize: 13 }}>
                <input type="checkbox" style={{ marginRight: 8 }} /> Remember
              </label>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn primary" type="submit" disabled={loading}>
                {loading ? "Signing in…" : "Sign in"}
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={() => nav("/register")}
              >
                Create account
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
