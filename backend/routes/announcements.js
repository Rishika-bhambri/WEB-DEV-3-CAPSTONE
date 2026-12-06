import { Router } from "express";
import Announcement from "../models/Announcement.js";
import { protect, adminOnly } from "../middleware/auth.js";
const router = Router();
router.get("/", protect, async (_req, res, next) => {
  try { res.json(await Announcement.find().sort({ createdAt: -1 }).populate("course", "title").populate("author", "name")); }
  catch (e) { next(e); }
});
router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const { title, message, course = null } = req.body;
    if (!title?.trim() || !message?.trim()) return res.status(400).json({ message: "Title and message are required" });
    res.status(201).json(await Announcement.create({ title, message, course: course || null, author: req.user._id }));
  } catch (e) { next(e); }
});
export default router;
