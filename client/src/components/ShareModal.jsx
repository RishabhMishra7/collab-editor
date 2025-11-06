import React, { useEffect, useState } from "react";
import api from "../api/api";

export default function ShareModal({ docId, onClose }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("editor");
  const [loading, setLoading] = useState(false);
  const [permissions, setPermissions] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await api.get(`/documents/${docId}`);
        if (mounted) setPermissions(res.data.permissions || []);
      } catch {
        if (mounted) setPermissions([]);
      }
    }
    load();
    return () => (mounted = false);
  }, [docId]);

  async function handleShare(e) {
    e.preventDefault();
    setError("");
    if (!email) {
      setError("Email required");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post(`/documents/${docId}/share`, { email, role });
      setPermissions(res.data.permissions || []);
      setEmail("");
      setRole("editor");
      toast("Collaborator added");
    } catch (err) {
      const msg = err?.response?.data?.message || "Error sharing";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  function toast(txt) {
    const el = document.createElement("div");
    el.textContent = txt;
    Object.assign(el.style, {
      position: "fixed",
      right: 20,
      bottom: 20,
      padding: "10px 14px",
      borderRadius: 10,
      background: "rgba(214,69,74,0.9)",
      color: "#fff",
      zIndex: 9999,
    });
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }

  return (
    <div className="share-overlay">
      <div className="share-box">
        <div className="share-header">
          <h3>Share Document</h3>
          <button onClick={onClose} className="close-btn">
            ✕
          </button>
        </div>

        <form onSubmit={handleShare} className="share-form">
          <input
            placeholder="bob@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="input"
          >
            <option value="editor">Editor</option>
            <option value="viewer">Viewer</option>
          </select>
          <button className="btn primary" type="submit" disabled={loading}>
            {loading ? "Sharing..." : "Share"}
          </button>
        </form>

        {error && <div className="error-text">{error}</div>}

        <div className="share-access">
          <div className="small-muted">Current Access</div>
          {permissions.length === 0 ? (
            <div className="small-muted">No collaborators yet</div>
          ) : (
            permissions.map((p) => (
              <div key={String(p.user._id || p.user)} className="share-row">
                <div>
                  <div className="user-name">
                    {p.user?.name || p.user?.email}
                  </div>
                  <div className="user-email">{p.user?.email}</div>
                </div>
                <div className="user-role">{p.role}</div>
              </div>
            ))
          )}
        </div>

        <div className="share-footer">
          <button className="btn ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
