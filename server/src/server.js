// server/src/server.js
const http = require("http");
const app = require("./app");
const connectDB = require("./config/db");
const config = require("./config/index");
const setupSockets = require("./websockets/documentSocket");
const { Server } = require("socket.io");

async function start() {
  try {
    console.log("Connecting to DB...");
    const mongoUri = config.mongoUri || "mongodb://127.0.0.1:27017/collabDB";
    await connectDB(mongoUri);
    console.log("✅ DB connected");

    const server = http.createServer(app);

    // ✅ Allow both frontend dev ports
    const io = new Server(server, {
      cors: {
        origin: [
          "http://localhost:5173",
          "http://127.0.0.1:5173",
          "http://localhost:3000",
          "http://127.0.0.1:3000",
        ],
        credentials: true,
      },
      transports: ["websocket", "polling"],
      allowEIO3: true,
    });

    io.on("connection", (socket) => {
      console.log("🟢 Socket connected:", socket.id);
      socket.on("disconnect", (reason) => {
        console.log("🔴 Socket disconnected:", reason, socket.id);
      });
    });

    setupSockets(io);

    const PORT = config.port || 4000;
    server.listen(PORT, () => {
      console.log(`🚀 Server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Server startup error:", err);
    process.exit(1);
  }
}

start();
