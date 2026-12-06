import mongoose from "mongoose";
const submissionSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  answer: { type: String, required: true, maxlength: 5000 },
  submittedAt: { type: Date, default: Date.now },
  grade: { type: Number, min: 0, max: 100, default: null },
  feedback: { type: String, maxlength: 1000, default: "" }
});
const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  instructions: { type: String, required: true, maxlength: 3000 },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  dueDate: { type: Date, default: null },
  submissions: [submissionSchema]
}, { timestamps: true });
export default mongoose.model("Assignment", assignmentSchema);
