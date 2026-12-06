import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  message: { type: String, required: true, maxlength: 3000 },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", default: null },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });
export default mongoose.model("Announcement", schema);
