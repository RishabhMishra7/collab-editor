// server/src/websockets/documentSocket.js
const Document = require("../models/Document");
const Delta = require("quill-delta");

const docs = {};
const MAX_OP_HISTORY = 100;

function ensureDocLoaded(docId) {
  if (!docs[docId]) {
    docs[docId] = {
      delta: new Delta(),
      version: 1,
      history: [],
      clients: {},
    };
  }
  return docs[docId];
}

module.exports = function (io) {
  io.on("connection", (socket) => {
    console.log("🟢 Socket connected:", socket.id);

    // JOIN DOCUMENT
    socket.on("join-document", async ({ docId, user }) => {
      if (!docId) return;
      socket.join(docId);
      socket.docId = docId;
      socket.user = user || { id: "anonymous", name: "Anonymous" };

      const state = ensureDocLoaded(docId);

      // Load content from DB if first time
      if (state.delta.ops.length === 0) {
        try {
          const doc = await Document.findById(docId).lean();
          if (doc && doc.content) {
            let parsed;
            try {
              parsed =
                typeof doc.content === "string"
                  ? JSON.parse(doc.content)
                  : doc.content;
            } catch {
              parsed = { ops: [] };
            }
            state.delta = new Delta(parsed.ops || []);
            state.version = doc.version || 1;
          }
        } catch (err) {
          console.error("❌ DB load error:", err);
        }
      }

      // Register user
      state.clients[socket.id] = socket.user;
      io.to(docId).emit("presence", { clients: Object.values(state.clients) });

      socket.emit("document-content", {
        content: state.delta,
        version: state.version,
      });
    });

    // TEXT CHANGE HANDLER WITH VERSION CONTROL
    socket.on("text-change", ({ docId, delta, version }) => {
      if (!docId) docId = socket.docId;
      if (!docId || !delta) return;

      const state = ensureDocLoaded(docId);
      const incoming = new Delta(delta);

      if (version !== state.version) {
        // client is out of sync — send resync
        console.log("⚠️ Version mismatch, resyncing...");
        socket.emit("resync", {
          content: state.delta,
          version: state.version,
        });
        return;
      }

      // Apply delta to server doc
      try {
        state.delta = state.delta.compose(incoming);
        state.version++;

        const op = {
          delta: incoming,
          version: state.version,
          user: socket.user,
        };
        state.history.push(op);
        if (state.history.length > MAX_OP_HISTORY) state.history.shift();

        // ✅ Deep clone before emitting
        const safeDelta = JSON.parse(JSON.stringify(incoming));

        // Broadcast to others
        socket.to(docId).emit("text-change", {
          delta: safeDelta,
          version: state.version,
          user: socket.user,
        });

        // Send ack to sender
        socket.emit("text-change-ack", { version: state.version });
      } catch (err) {
        console.error("❌ text-change error:", err);
      }
    });

    // CURSOR
    socket.on("cursor-move", ({ docId, cursor }) => {
      if (!docId) docId = socket.docId;
      if (!docId) return;
      socket.to(docId).emit("cursor-update", {
        user: socket.user,
        cursor,
      });
    });

    // SAVE REQUEST
    socket.on("request-save", async ({ docId }) => {
      try {
        const state = ensureDocLoaded(docId);
        const doc = await Document.findById(docId);
        if (doc) {
          doc.content = JSON.stringify(state.delta);
          doc.version = state.version;
          await doc.save();
          io.to(docId).emit("document-saved", {
            success: true,
            version: state.version,
          });
        }
      } catch (err) {
        console.error("❌ Save error:", err);
        socket.emit("document-saved", { success: false });
      }
    });

    // DISCONNECT HANDLER
    socket.on("disconnect", (reason) => {
      const docId = socket.docId;
      if (docId && docs[docId]) {
        delete docs[docId].clients[socket.id];
        io.to(docId).emit("presence", {
          clients: Object.values(docs[docId].clients),
        });
      }
      console.log(`🔴 Socket disconnected (${reason}):`, socket.id);
    });
  });
};
