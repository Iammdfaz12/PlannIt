const mongoose = require("mongoose");

const PROGRESS = ["Not Started", "In Progress", "Completed"];
const PRIORITY = ["High", "Medium", "Low"];

const taskSchema = new mongoose.Schema({
  category: String,
  title: String,
  description: String,
  progress: { type: String, enum: PROGRESS, default: "Not Started" },
  priority: { type: String, enum: PRIORITY, default: "High" },
  pinned: { type: Boolean, default: false },
  userId: { type: String, required: true, index: true },
});

module.exports = {
  Task: mongoose.model("Task", taskSchema),
  PROGRESS,
  PRIORITY,
};
