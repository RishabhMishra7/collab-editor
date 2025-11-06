const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const limiter = require("./middleware/rateLimiter");
const { clientUrl } = require("./config/index");
const authRoutes = require("./routes/auth");
const documentRoutes = require("./routes/documents");
const aiRoutes = require("./routes/ai");
const app = express();
app.use(helmet());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(limiter);
app.use(morgan("dev"));
app.use(cors({ origin: clientUrl, credentials: true }));
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/ai", aiRoutes);
// somewhere near other route mounts, e.g. after `app.use('/api/documents', require('./routes/document'));`
app.use("/api/ai", require("./routes/ai"));

module.exports = app;
