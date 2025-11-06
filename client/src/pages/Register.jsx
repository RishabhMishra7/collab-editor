import React, { useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

export default function Register({ onLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    try {
      const res = await api.post("/auth/register", { name, email, password });
      onLogin(res.data.user);
      nav("/");
    } catch (err) {
      alert(err?.response?.data?.message || "Registration failed");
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
        <h2>Create account</h2>
        <div className="kv" style={{ marginBottom: 12 }}>
          Start collaborating with your team
        </div>
        <form onSubmit={submit}>
          <input
            className="input"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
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
              <button className="btn primary" type="submit">
                Create account
              </button>
            </div>
            <div>
              <button
                type="button"
                className="btn ghost"
                onClick={() => nav("/login")}
              >
                Already have an account
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
