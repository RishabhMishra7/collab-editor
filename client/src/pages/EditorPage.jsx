// client/src/pages/EditorPage.jsx
import React, { useEffect, useRef, useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { initSocket, getSocket } from "../services/socket";
import api from "../api/api";
import { useParams, useNavigate } from "react-router-dom";
import ShareModal from "../components/ShareModal";
import PresenceList from "../components/PresenceList";

function normalizeContent(raw) {
  if (!raw) return { ops: [] };
  try {
    if (typeof raw === "object") {
      if (Array.isArray(raw)) return { ops: raw };
      if (raw.ops && Array.isArray(raw.ops)) return raw;
    }
    if (typeof raw === "string") {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return { ops: parsed };
      if (parsed && parsed.ops && Array.isArray(parsed.ops)) return parsed;
    }
  } catch {
    return { ops: [] };
  }
  return { ops: [] };
}

export default function EditorPage({ user }) {
  const { id: docId } = useParams();
  const nav = useNavigate();

  const quillRef = useRef(null);
  const socketRef = useRef(null);
  const versionRef = useRef(1);
  const isPendingChange = useRef(false);

  const [serverDelta, setServerDelta] = useState({ ops: [] });
  const [userRole, setUserRole] = useState("owner");
  const [clients, setClients] = useState([]);
  const [showShare, setShowShare] = useState(false);
  const [aiWorking, setAiWorking] = useState(false);

  // Load document from API
  useEffect(() => {
    async function loadDoc() {
      try {
        const res = await api.get(`/documents/${docId}`);
        const data = res.data;
        const ownerId = data.owner?._id || data.owner;
        if (String(ownerId) === String(user.id)) setUserRole("owner");
        else setUserRole(data.userRole || "viewer");
        setServerDelta(normalizeContent(data.content));
        versionRef.current = data.version || 1;
      } catch (err) {
        alert("Failed to load document.");
        nav("/");
      }
    }
    loadDoc();
  }, [docId]);

  // Apply content to Quill when serverDelta changes
  useEffect(() => {
    const quill = quillRef.current?.getEditor();
    if (quill && serverDelta && serverDelta.ops) {
      quill.setContents(serverDelta);
    }
  }, [serverDelta]);

  // Setup socket connection
  useEffect(() => {
    const s = initSocket();
    socketRef.current = s;

    s.on("connect", () => {
      console.log("🟢 Socket connected:", s.id);
      s.emit("join-document", {
        docId,
        user: { id: user.id, name: user.name },
      });
    });

    s.on("document-content", ({ content, version }) => {
      setServerDelta(normalizeContent(content));
      versionRef.current = version || versionRef.current;
    });

    s.on("text-change", ({ delta, version }) => {
      const quill = quillRef.current?.getEditor();
      if (quill && delta) {
        quill.updateContents(delta);
        versionRef.current = version || versionRef.current;
      }
    });

    s.on("text-change-ack", ({ version }) => {
      versionRef.current = version || versionRef.current;
      isPendingChange.current = false;
    });

    s.on("resync", ({ content, version }) => {
      setServerDelta(normalizeContent(content));
      versionRef.current = version || versionRef.current;
      isPendingChange.current = false;
    });

    s.on("presence", ({ clients: list }) => setClients(list || []));

    return () => {
      try {
        s.emit("leave-document", { docId });
      } catch {}
      try {
        s.disconnect();
      } catch {}
    };
  }, [docId]);

  // Handle text changes
  function onQuillChange(content, delta, source) {
    if (source !== "user" || userRole === "viewer") return;
    if (isPendingChange.current) return;

    const s = getSocket();
    if (!s || !s.connected) return;

    try {
      isPendingChange.current = true;
      const cleanDelta = JSON.parse(JSON.stringify(delta));
      s.emit("text-change", {
        docId,
        delta: cleanDelta,
        version: versionRef.current,
      });
    } catch (err) {
      console.error("emit text-change failed", err);
      isPendingChange.current = false;
    }
  }

  // Manual save
  async function manualSave() {
    if (userRole === "viewer") return;
    const quill = quillRef.current?.getEditor();
    const ops = (quill && quill.getContents().ops) || [];
    await api.put(`/documents/${docId}`, { content: { ops } });
    getSocket()?.emit("request-save", { docId });
    alert("Saved");
  }

  /* ---------- AI Helpers ---------- */
  function getSelectedText() {
    const quill = quillRef.current?.getEditor();
    if (!quill) return { text: "", range: null };
    const range = quill.getSelection();
    if (!range || range.length === 0)
      return { text: quill.getText(), range: null };
    const text = quill.getText(range.index, range.length);
    return { text, range };
  }

  function replaceSelectionWithText(range, newText) {
    const quill = quillRef.current?.getEditor();
    if (!quill) return;
    if (!range) {
      quill.setText(newText);
    } else {
      quill.deleteText(range.index, range.length);
      quill.insertText(range.index, newText);
      quill.setSelection(range.index + newText.length, 0);
    }
  }

  async function callAI(endpoint, body, label) {
    setAiWorking(true);
    try {
      const res = await api.post(`/ai/${endpoint}`, body);
      const result = res.data?.result;
      if (!result || !result.trim()) {
        alert("No AI response received.");
        return null;
      }
      return result;
    } catch (err) {
      console.error(`${label} failed`, err);
      alert(`${label} failed.`);
    } finally {
      setAiWorking(false);
    }
    return null;
  }

  // AI Actions
  async function handleGrammar() {
    const { text, range } = getSelectedText();
    if (!text.trim()) return alert("Select text to check grammar.");
    const result = await callAI("grammar", { text }, "Grammar Check");
    if (result && window.confirm("Apply corrected text?"))
      replaceSelectionWithText(range, result);
  }

  async function handleEnhance() {
    const { text, range } = getSelectedText();
    if (!text.trim()) return alert("Select text to enhance.");
    const result = await callAI("enhance", { text }, "Enhance Writing");
    if (result && window.confirm("Apply improved text?"))
      replaceSelectionWithText(range, result);
  }

  async function handleSummarize() {
    const { text } = getSelectedText();
    if (!text.trim()) return alert("No text to summarize.");
    const result = await callAI("summarize", { text }, "Summarize");
    if (result && window.confirm(`Insert summary?\n\n${result}`)) {
      const quill = quillRef.current?.getEditor();
      quill.insertText(quill.getLength(), `\n\nSummary:\n${result}\n`);
    }
  }

  async function handleComplete() {
    const quill = quillRef.current?.getEditor();
    const sel = quill && quill.getSelection();
    const idx = sel ? sel.index + (sel.length || 0) : quill.getLength() - 1;
    const before = quill.getText(Math.max(0, idx - 400), Math.min(400, idx));
    const result = await callAI(
      "complete",
      { context: before, maxTokens: 80 },
      "Autocomplete"
    );
    if (result && window.confirm(`Insert completion?\n\n${result}`))
      quill.insertText(idx, result);
  }

  async function handleSuggest() {
    const { text } = getSelectedText();
    if (!text.trim()) return alert("Select text to get suggestions.");
    const result = await callAI(
      "suggest",
      { text, type: "ideas" },
      "Suggestions"
    );
    if (result && window.confirm(`Insert suggestions?\n\n${result}`)) {
      const quill = quillRef.current?.getEditor();
      quill.insertText(quill.getLength(), `\n\nAI Suggestions:\n${result}\n`);
    }
  }

  return (
    <div className="editor-shell">
      <div className="editor-left">
        <h3>Collaborators</h3>
        <PresenceList clients={clients} />
        <div className="small-muted">
          Role: <b>{userRole}</b>
        </div>
        <button className="btn small ghost" onClick={() => nav("/")}>
          ← Back
        </button>
      </div>

      <div className="editor-main">
        <div className="editor-top">
          <h2>Document Editor</h2>

          {/* ✅ Modern AI Toolbar */}
          <div className="ai-toolbar">
            <button
              className="ai-btn"
              onClick={handleGrammar}
              disabled={aiWorking}
            >
              🧠 Grammar Check
            </button>
            <button
              className="ai-btn"
              onClick={handleEnhance}
              disabled={aiWorking}
            >
              ✨ Enhance Writing
            </button>
            <button
              className="ai-btn"
              onClick={handleSummarize}
              disabled={aiWorking}
            >
              📄 Summarize
            </button>
            <button
              className="ai-btn"
              onClick={handleSuggest}
              disabled={aiWorking}
            >
              💡 Suggestions
            </button>
            <button
              className="ai-btn"
              onClick={handleComplete}
              disabled={aiWorking}
            >
              ⚡ Autocomplete
            </button>

            <button className="btn small primary" onClick={manualSave}>
              💾 Save
            </button>
            <button className="btn small" onClick={() => setShowShare(true)}>
              🔗 Share
            </button>

            {aiWorking && (
              <div className="ai-working-indicator">🤖 AI Working...</div>
            )}
          </div>
        </div>

        <ReactQuill
          ref={quillRef}
          theme="snow"
          readOnly={userRole === "viewer"}
          onChange={onQuillChange}
          modules={{
            toolbar:
              userRole === "viewer"
                ? false
                : [
                    ["bold", "italic", "underline"],
                    [{ header: [1, 2, 3, false] }],
                    ["link", "image"],
                  ],
          }}
        />
      </div>

      {showShare && (
        <ShareModal docId={docId} onClose={() => setShowShare(false)} />
      )}
    </div>
  );
}
