import React from "react";
import api from "../api/api";
import { FiLogOut } from "react-icons/fi";
import { FaRobot } from "react-icons/fa";

export default function Header({ user, onLogout }) {
  async function logout() {
    try {
      await api.post("/auth/logout");
    } catch (e) {}
    onLogout();
  }

  return (
    <header className="header glassy-header">
      <div className="brand">
        <div className="logo pulse">CE</div>
        <div>
          <div className="title">Collab Editor</div>
          <div className="subtitle">Realtime AI Workspace</div>
        </div>
      </div>

      <div className="header-ai-icon">
        <FaRobot className="ai-icon" title="AI-Powered Editor" />
      </div>

      <div className="controls">
        <div className="user-meta">
          <div className="user-name">{user?.name}</div>
          <div className="user-email">{user?.email}</div>
        </div>
        <button className="btn ghost icon-btn" onClick={logout} title="Logout">
          <FiLogOut size={18} />
        </button>
      </div>
    </header>
  );
}
