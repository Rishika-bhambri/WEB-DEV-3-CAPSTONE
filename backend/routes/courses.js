import { Router } from "express";
import Course from "../models/Course.js";
import { protect, adminOnly } from "../middleware/auth.js";
const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const { search = "", category = "" } = req.query;
    const filter = {};
    if (search) filter.$or = [{ title: { $regex: search, $options: "i" } }, { description: { $regex: search, $options: "i" } }];
    if (category) filter.category = category;
    res.json(await Course.find(filter).sort({ createdAt: -1 }).populate("enrolledStudents", "name email"));
  } catch (e) { next(e); }
});
router.get("/:id", async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (e) { next(e); }
});
router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const { title, description, category, instructor, duration, resources = [] } = req.body;
    if (!title?.trim() || !description?.trim() || !category?.trim() || !instructor?.trim()) return res.status(400).json({ message: "Title, description, category and instructor are required" });
    res.status(201).json(await Course.create({ title, description, category, instructor, duration, resources }));
  } catch (e) { next(e); }
});
router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (e) { next(e); }
});
router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json({ message: "Course deleted" });
  } catch (e) { next(e); }
});
router.post("/:id/enroll", protect, async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (req.user.role !== "student") return res.status(403).json({ message: "Only students can enroll" });
    if (!course.enrolledStudents.some(id => id.equals(req.user._id))) course.enrolledStudents.push(req.user._id);
    await course.save();
    res.json({ message: "Enrollment successful", course });
  } catch (e) { next(e); }
});
export default router;
