import React, { useEffect, useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [docs, setDocs] = useState([]);
  const nav = useNavigate();

  async function load() {
    try {
      const res = await api.get("/documents");
      setDocs(res.data);
    } catch (err) {
      console.error("Error loading documents:", err);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function create() {
    try {
      const res = await api.post("/documents", {
        title: "New Document " + Date.now(),
      });
      nav(`/editor/${res.data._id}`);
    } catch (err) {
      console.error("Error creating document:", err);
    }
  }

  async function deleteDoc(id, title) {
    const confirmDel = window.confirm(
      `Are you sure you want to delete "${title}"?`
    );
    if (!confirmDel) return;
    try {
      await api.delete(`/documents/${id}`);
      setDocs((prev) => prev.filter((d) => d._id !== id));
    } catch (err) {
      console.error("Error deleting document:", err);
      alert("Failed to delete document.");
    }
  }

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1 className="h1">Your Documents</h1>
        <button className="btn primary" onClick={create}>
          ➕ New Document
        </button>
      </div>

      <div className="doc-list">
        {docs.length === 0 ? (
          <p style={{ color: "var(--muted)", marginTop: 30 }}>
            No documents found. Create one to get started!
          </p>
        ) : (
          docs.map((d) => (
            <div key={d._id} className="doc">
              <div
                className="doc-header"
                onClick={() => nav(`/editor/${d._id}`)}
              >
                <div className="title">{d.title}</div>
              </div>
              <div className="doc-footer">
                <div className="meta">ID: {d._id.slice(-6).toUpperCase()}</div>
                <button
                  className="delete-btn"
                  title="Delete document"
                  onClick={() => deleteDoc(d._id, d.title)}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
