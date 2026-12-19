const Complaint = require("../models/Complaint");
const asyncHandler = require("../utils/asyncHandler");

const allowedCategories = Complaint.categories;

exports.list = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { submittedBy: req.user._id };
  if (req.query.status && Complaint.statuses.includes(req.query.status)) filter.status = req.query.status;
  if (req.query.category && allowedCategories.includes(req.query.category)) filter.category = req.query.category;
  if (req.query.search) {
    const safe = String(req.query.search).slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ title: { $regex: safe, $options: "i" } }, { description: { $regex: safe, $options: "i" } }];
  }

  const complaints = await Complaint.find(filter)
    .populate("submittedBy", "name email")
    .sort({ createdAt: -1 })
    .limit(200);
  res.json({ success: true, count: complaints.length, complaints });
});

exports.getOne = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id).populate("submittedBy", "name email");
  if (!complaint) return res.status(404).json({ success: false, message: "Complaint not found." });
  if (req.user.role !== "admin" && !complaint.submittedBy._id.equals(req.user._id)) {
    return res.status(403).json({ success: false, message: "You cannot access this complaint." });
  }
  res.json({ success: true, complaint });
});

exports.create = asyncHandler(async (req, res) => {
  const { title, description, category, location = "" } = req.body;
  if (!title || String(title).trim().length < 5 || String(title).trim().length > 100) {
    return res.status(400).json({ success: false, message: "Title must be between 5 and 100 characters." });
  }
  if (!description || String(description).trim().length < 10 || String(description).trim().length > 2000) {
    return res.status(400).json({ success: false, message: "Description must be between 10 and 2000 characters." });
  }
  if (!allowedCategories.includes(category)) {
    return res.status(400).json({ success: false, message: "Choose a valid complaint category." });
  }
  const complaint = await Complaint.create({
    title, description, category, location, submittedBy: req.user._id
  });
  const populated = await complaint.populate("submittedBy", "name email");
  res.status(201).json({ success: true, complaint: populated });
});

exports.update = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ success: false, message: "Complaint not found." });
  if (!complaint.submittedBy.equals(req.user._id)) {
    return res.status(403).json({ success: false, message: "You can only edit your own complaints." });
  }
  if (complaint.status !== "Pending") {
    return res.status(400).json({ success: false, message: "Only pending complaints can be edited." });
  }

  const fields = ["title", "description", "category", "location"];
  fields.forEach(field => {
    if (req.body[field] !== undefined) complaint[field] = req.body[field];
  });
  await complaint.save();
  await complaint.populate("submittedBy", "name email");
  res.json({ success: true, complaint });
});

exports.remove = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ success: false, message: "Complaint not found." });
  if (!complaint.submittedBy.equals(req.user._id)) {
    return res.status(403).json({ success: false, message: "You can only delete your own complaints." });
  }
  if (complaint.status !== "Pending") {
    return res.status(400).json({ success: false, message: "Only pending complaints can be deleted." });
  }
  await complaint.deleteOne();
  res.json({ success: true, message: "Complaint deleted." });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!Complaint.statuses.includes(status)) {
    return res.status(400).json({ success: false, message: "Choose a valid complaint status." });
  }
  const complaint = await Complaint.findByIdAndUpdate(
    req.params.id, { status }, { new: true, runValidators: true }
  ).populate("submittedBy", "name email");
  if (!complaint) return res.status(404).json({ success: false, message: "Complaint not found." });
  res.json({ success: true, complaint });
});

exports.stats = asyncHandler(async (req, res) => {
  const match = req.user.role === "admin" ? {} : { submittedBy: req.user._id };
  const [total, pending, inProgress, resolved] = await Promise.all([
    Complaint.countDocuments(match),
    Complaint.countDocuments({ ...match, status: "Pending" }),
    Complaint.countDocuments({ ...match, status: "In Progress" }),
    Complaint.countDocuments({ ...match, status: "Resolved" })
  ]);
  res.json({ success: true, stats: { total, pending, inProgress, resolved } });
});
