import mongoose from "mongoose";
const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  url: { type: String, required: true, trim: true }
}, { _id: true });
const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, maxlength: 2000 },
  category: { type: String, required: true, trim: true },
  instructor: { type: String, required: true, trim: true },
  duration: { type: String, default: "Self-paced" },
  resources: [resourceSchema],
  enrolledStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
}, { timestamps: true });
export default mongoose.model("Course", courseSchema);
