const express = require("express");
const { body, validationResult } = require("express-validator");
const Document = require("../models/Document");
const User = require("../models/User");
const auth = require("../middleware/auth");
const shareService = require("../services/shareService");

const router = express.Router();

/* helpers */
function roleSatisfies(role, required) {
  const order = { viewer: 1, editor: 2, owner: 3, admin: 4 };
  return order[role] >= order[required];
}
function idOf(m) {
  if (!m) return null;
  if (typeof m === "string") return m;
  if (m._id) return String(m._id);
  return String(m);
}

/** Normalize any content into an object { ops: [...] } */
function normalizeContent(raw) {
  try {
    if (raw == null) return { ops: [] };

    // already parsed object
    if (typeof raw === "object") {
      if (Array.isArray(raw)) return { ops: raw };
      if (raw.ops && Array.isArray(raw.ops)) return { ops: raw.ops };
      return { ops: [] };
    }

    // if string
    if (typeof raw === "string") {
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch (e) {
        try {
          parsed = JSON.parse(JSON.parse(raw));
        } catch {
          return { ops: [] };
        }
      }

      if (Array.isArray(parsed)) return { ops: parsed };
      if (parsed && parsed.ops && Array.isArray(parsed.ops))
        return { ops: parsed.ops };
      return { ops: [] };
    }

    return { ops: [] };
  } catch (err) {
    console.warn("normalizeContent error:", err);
    return { ops: [] };
  }
}

/* ============================================
   GET all user docs (no content)
============================================ */
router.get("/", auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const docs = await Document.find({
      $or: [{ owner: userId }, { "permissions.user": userId }],
    })
      .select("-content")
      .sort({ updatedAt: -1 })
      .lean();
    return res.json(docs);
  } catch (err) {
    console.error("Fetch documents error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* ============================================
   Create new doc
   (stringify content before save)
============================================ */
router.post(
  "/",
  auth,
  body("title").optional().isString(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    try {
      const title = req.body.title || "Untitled Document";
      const emptyContent = JSON.stringify({ ops: [] });

      const doc = new Document({
        title,
        owner: req.user._id,
        permissions: [{ user: req.user._id, role: "owner" }],
        content: emptyContent, // stored as string
      });
      await doc.save();
      return res.status(201).json(doc);
    } catch (err) {
      console.error("Create doc error:", err);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

/* ============================================
   GET doc by id
============================================ */
router.get("/:id", auth, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id)
      .populate("permissions.user", "name email")
      .lean();

    if (!doc) return res.status(404).json({ message: "Document not found" });

    let userRole = null;
    const ownerId = idOf(doc.owner);
    const callerId = idOf(req.user._id);

    if (ownerId && ownerId === callerId) userRole = "owner";
    else {
      const found = (doc.permissions || []).find(
        (p) => idOf(p.user) === callerId
      );
      if (found) userRole = found.role;
    }

    if (!userRole && !doc.isPublic)
      return res.status(403).json({ message: "Forbidden" });

    const parsedContent = normalizeContent(doc.content);

    return res.json({
      ...doc,
      content: parsedContent,
      userRole,
    });
  } catch (err) {
    console.error("Fetch document error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* ============================================
   UPDATE doc
   (normalize + stringify before save)
============================================ */
router.put("/:id", auth, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Not found" });

    const role = doc.getRoleFor(req.user._id);
    if (!role || !roleSatisfies(role, "editor"))
      return res.status(403).json({ message: "Forbidden" });

    if (req.body.title) doc.title = req.body.title;

    if (req.body.content !== undefined) {
      const normalized = normalizeContent(req.body.content);
      doc.content = JSON.stringify(normalized); // store as string
    }

    doc.version = (doc.version || 1) + 1;
    await doc.save();
    return res.json({ message: "Updated", id: doc._id });
  } catch (err) {
    console.error("Update document error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* ============================================
   DELETE doc
============================================ */
router.delete("/:id", auth, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Not found" });

    if (
      String(doc.owner) !== String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Only owner or admin can delete" });
    }

    await Document.deleteOne({ _id: doc._id });
    return res.json({ message: "Deleted" });
  } catch (err) {
    console.error("Delete document error:", err);
    return res.status(500).json({ message: "Server error during delete" });
  }
});

/* ============================================
   SHARE by email
============================================ */
router.post("/:id/share", auth, async (req, res) => {
  try {
    const { email, role } = req.body;
    if (!email || !role)
      return res.status(400).json({ message: "Email and role are required" });

    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Document not found" });

    const callerRole = doc.getRoleFor(req.user._id);
    if (!callerRole || !roleSatisfies(callerRole, "editor"))
      return res.status(403).json({ message: "Forbidden" });

    const userToAdd = await User.findOne({ email });
    if (!userToAdd) return res.status(404).json({ message: "User not found" });

    doc.permissions = doc.permissions || [];
    const existing = doc.permissions.find(
      (p) => String(p.user) === String(userToAdd._id)
    );
    if (existing) existing.role = role;
    else doc.permissions.push({ user: userToAdd._id, role });

    await doc.save();

    const updated = await Document.findById(doc._id)
      .populate("permissions.user", "name email")
      .lean();

    return res.json({
      message: "Collaborator added",
      permissions: updated.permissions,
    });
  } catch (err) {
    console.error("Share error:", err);
    return res.status(500).json({ message: "Server error while sharing" });
  }
});

/* ============================================
   Token-based share resolve
============================================ */
router.get("/share/resolve/:token", async (req, res) => {
  try {
    const token = req.params.token;
    const payload = shareService.verifyShareToken(token);
    if (!payload || !payload.docId)
      return res.status(400).json({ message: "Invalid or expired token" });

    const doc = await Document.findById(payload.docId).lean();
    if (!doc) return res.status(404).json({ message: "Document not found" });

    const parsedContent = normalizeContent(doc.content);
    return res.json({ ...doc, content: parsedContent });
  } catch (err) {
    console.error("Resolve share error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
