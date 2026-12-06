import { Router } from "express";
import Assignment from "../models/Assignment.js";
import Course from "../models/Course.js";
import { protect, adminOnly } from "../middleware/auth.js";
const router = Router();

router.get("/", protect, async (req, res, next) => {
  try {
    const items = await Assignment.find().populate("course", "title");
    if (req.user.role === "admin") return res.json(items);
    res.json(items.map(a => {
      const obj = a.toObject();
      obj.submissions = obj.submissions.filter(s => String(s.student) === String(req.user._id));
      return obj;
    }));
  } catch (e) { next(e); }
});
router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const { title, instructions, course, dueDate } = req.body;
    if (!title?.trim() || !instructions?.trim() || !course) return res.status(400).json({ message: "Title, instructions and course are required" });
    if (!(await Course.findById(course))) return res.status(404).json({ message: "Course not found" });
    res.status(201).json(await Assignment.create({ title, instructions, course, dueDate: dueDate || null }));
  } catch (e) { next(e); }
});
router.post("/:id/submit", protect, async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });
    if (req.user.role !== "student") return res.status(403).json({ message: "Only students can submit" });
    const { answer } = req.body;
    if (!answer?.trim()) return res.status(400).json({ message: "Please enter your answer or submission link" });
    const existing = assignment.submissions.find(s => s.student.equals(req.user._id));
    if (existing) { existing.answer = answer.trim(); existing.submittedAt = new Date(); existing.grade = null; existing.feedback = ""; }
    else assignment.submissions.push({ student: req.user._id, answer: answer.trim() });
    await assignment.save();
    res.json({ message: "Assignment submitted", assignment });
  } catch (e) { next(e); }
});
router.patch("/:id/grade/:submissionId", protect, adminOnly, async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });
    const submission = assignment.submissions.id(req.params.submissionId);
    if (!submission) return res.status(404).json({ message: "Submission not found" });
    const grade = Number(req.body.grade);
    if (!Number.isFinite(grade) || grade < 0 || grade > 100) return res.status(400).json({ message: "Grade must be between 0 and 100" });
    submission.grade = grade;
    submission.feedback = String(req.body.feedback || "").slice(0, 1000);
    await assignment.save();
    res.json({ message: "Submission graded", assignment });
  } catch (e) { next(e); }
});
export default router;
