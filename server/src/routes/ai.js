// server/src/routes/ai.js
const express = require("express");
const auth = require("../middleware/auth"); // protect endpoints (optional)
const {
  grammarCheck,
  enhanceText,
  summarizeText,
  completeText,
  suggestText,
} = require("../services/geminiService");

const router = express.Router();

// NOTE: keep payload small (selected text). If client sends large text, you may want to chunk.

router.post("/grammar", auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim())
      return res.status(400).json({ message: "text required" });
    const corrected = await grammarCheck(text);
    return res.json({ result: corrected });
  } catch (err) {
    console.error("AI grammar error:", err?.message || err);
    return res.status(500).json({ message: "AI error" });
  }
});

router.post("/enhance", auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim())
      return res.status(400).json({ message: "text required" });
    const improved = await enhanceText(text);
    return res.json({ result: improved });
  } catch (err) {
    console.error("AI enhance error:", err?.message || err);
    return res.status(500).json({ message: "AI error" });
  }
});

router.post("/summarize", auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim())
      return res.status(400).json({ message: "text required" });
    const summary = await summarizeText(text);
    return res.json({ result: summary });
  } catch (err) {
    console.error("AI summarize error:", err?.message || err);
    return res.status(500).json({ message: "AI error" });
  }
});

router.post("/complete", auth, async (req, res) => {
  try {
    const { context, maxTokens } = req.body;
    if (!context || !context.trim())
      return res.status(400).json({ message: "context required" });
    const completion = await completeText(context, Number(maxTokens || 60));
    return res.json({ result: completion });
  } catch (err) {
    console.error("AI complete error:", err?.message || err);
    return res.status(500).json({ message: "AI error" });
  }
});

router.post("/suggest", auth, async (req, res) => {
  try {
    const { text, type } = req.body;
    if (!text || !text.trim())
      return res.status(400).json({ message: "text required" });
    const suggestions = await suggestText(text, type || "ideas");
    return res.json({ result: suggestions });
  } catch (err) {
    console.error("AI suggest error:", err?.message || err);
    return res.status(500).json({ message: "AI error" });
  }
});

module.exports = router;
