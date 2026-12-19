const mongoose = require("mongoose");

const categories = ["Hostel", "Classroom", "Laboratory", "Library", "Cafeteria", "Washroom", "Transport", "Other"];
const statuses = ["Pending", "In Progress", "Resolved"];

const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 100 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  category: { type: String, required: true, enum: categories },
  location: { type: String, trim: true, maxlength: 120, default: "" },
  status: { type: String, enum: statuses, default: "Pending" },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

complaintSchema.index({ submittedBy: 1, createdAt: -1 });
complaintSchema.index({ status: 1, category: 1 });

module.exports = mongoose.model("Complaint", complaintSchema);
module.exports.categories = categories;
module.exports.statuses = statuses;
