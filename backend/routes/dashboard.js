import { Router } from "express";
import Course from "../models/Course.js";
import Assignment from "../models/Assignment.js";
import Announcement from "../models/Announcement.js";
import { protect } from "../middleware/auth.js";
const router = Router();
router.get("/", protect, async (req, res, next) => {
  try {
    const [courses, assignments, announcements] = await Promise.all([
      Course.find().sort({ createdAt: -1 }),
      Assignment.find().populate("course", "title"),
      Announcement.find().sort({ createdAt: -1 }).limit(5).populate("course", "title")
    ]);
    if (req.user.role === "admin") {
      const submissions = assignments.flatMap(a => a.submissions.map(s => ({ assignment: a.title, course: a.course?.title, ...s.toObject() })));
      return res.json({ role: "admin", courseCount: courses.length, assignmentCount: assignments.length, submissionCount: submissions.length, courses, assignments, announcements });
    }
    const enrolled = courses.filter(c => c.enrolledStudents.some(id => id.equals(req.user._id)));
    const myAssignments = assignments.map(a => {
      const sub = a.submissions.find(s => s.student.equals(req.user._id));
      return { ...a.toObject(), mySubmission: sub || null };
    });
    const submitted = myAssignments.filter(a => a.mySubmission).length;
    res.json({ role: "student", courseCount: courses.length, enrolledCourses: enrolled, assignmentCount: myAssignments.length, submittedCount: submitted, progress: myAssignments.length ? Math.round(submitted / myAssignments.length * 100) : 0, assignments: myAssignments, announcements });
  } catch (e) { next(e); }
});
export default router;
