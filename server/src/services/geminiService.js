// server/src/services/geminiService.js
const axios = require("axios");
const { geminiKey, geminiBase } = require("../config/index");

/**
 * Call Gemini API (correct method: key in query param)
 */
async function callGemini(prompt, type = "general") {
  if (!geminiKey) {
    console.warn("⚠️ No Gemini key — using mock response.");
    return `[MOCK_${type.toUpperCase()}]: ${prompt.slice(0, 60)}...`;
  }

  try {
    // ✅ Gemini requires the key as a query parameter, not a Bearer token
    const url = `${geminiBase}:generateContent?key=${geminiKey}`;
    const response = await axios.post(
      url,
      {
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      },
      { headers: { "Content-Type": "application/json" } }
    );

    const data = response.data;

    // ✅ Extract safely
    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "[No response from Gemini]";
    return text;
  } catch (err) {
    console.error(
      "❌ Gemini API error:",
      err.response?.status,
      err.response?.data || err.message
    );
    throw new Error("Gemini API call failed");
  }
}

/* ===============================
   Individual AI functions
=============================== */
async function grammarCheck(text) {
  const prompt = `Fix grammar, punctuation, and spelling mistakes in this text, without changing the meaning:\n\n${text}`;
  return callGemini(prompt, "grammar");
}

async function enhanceText(text) {
  const prompt = `Improve clarity, tone, and readability of this text while preserving its meaning:\n\n${text}`;
  return callGemini(prompt, "enhance");
}

async function summarizeText(text) {
  const prompt = `Summarize the following text briefly:\n\n${text}`;
  return callGemini(prompt, "summarize");
}

async function autocompleteText(context) {
  const prompt = `Continue writing the following naturally and coherently:\n\n${context}`;
  return callGemini(prompt, "autocomplete");
}

/* ✅ Add this new Suggestion function only */
async function suggestText(text) {
  const prompt = `Provide a short, natural continuation or writing suggestion for this text:\n\n${text}\n\nNext lines:`;
  return callGemini(prompt, "suggest");
}

/* ✅ FIX: Add missing completeText() for autocomplete route */
async function completeText(text) {
  const prompt = `Continue this text in the same style and tone:\n\n${text}`;
  return callGemini(prompt, "complete");
}

module.exports = {
  grammarCheck,
  enhanceText,
  summarizeText,
  autocompleteText,
  suggestText,
  completeText, // ✅ Added
};
