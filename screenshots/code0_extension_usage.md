Analyze my CampusConnect MERN application.

Explain the complete project architecture, including:

1. React frontend structure.
2. Express backend structure.
3. MongoDB database models.
4. REST API routes and controllers.
5. JWT authentication flow.
6. How a student complaint travels from the React interface to MongoDB and back.
7. How the administrator accesses and updates complaints.

Do not modify any files. First inspect the existing code and provide an explanation based on the actual implementation.

Trace the complete complaint management workflow in CampusConnect.

Explain how:
1. A student creates a complaint.
2. The React frontend validates and submits the form.
3. Axios sends the API request.
4. Express processes the request.
5. JWT middleware verifies the user.
6. Mongoose stores the complaint in MongoDB.
7. The complaint is retrieved and displayed on the dashboard.
8. An administrator updates the complaint status.

Identify the actual files and functions involved. Do not modify the code


CampusConnect Complaint Management Workflow
Based on my inspection of the codebase, here's the complete workflow trace:

---

1. Student Creates a Complaint (Frontend)
File: client/src/pages/NewComplaint.jsx

jsx// Lines 8-12: Form state
const [form, setForm] = useState({ title: "", category: "", location: "", description: "" });

// Lines 14-21: Submit handler
async function submit(e) {
  e.preventDefault(); setError(""); setBusy(true);
  try {
    await api.post("/complaints", form);  // → Axios call
    navigate("/complaints", { state: { message: "Your complaint has been submitted." } });
  } catch (err) { setError(err.response?.data?.message || "Could not submit complaint."); }
  finally { setBusy(false); }
}
Validation (HTML5 + React):

Title: required minLength="5" maxLength="100" (line 27)
Category: Required <select> (line 28)
Description: required minLength="10" maxLength="2000" (line 30)
---

2. Axios Sends the API Request
File: client/src/services/api.js

javascript// Lines 3-6: Axios instance with base URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" }
});

// Lines 8-12: Request interceptor attaches JWT
api.interceptors.request.use(config => {
  const token = localStorage.getItem("campusconnect_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
Request sent: POST http://localhost:5000/api/complaints with:

Headers: Authorization: Bearer <jwt>, Content-Type: application/json
Body: { title, description, category, location }
---

3. Express Receives & Routes the Request
File: server/server.js (lines 25-26)

javascriptapp.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
File: server/routes/complaintRoutes.js (lines 5-12)

javascriptrouter.use(protect);  // All routes require auth
router.get("/stats/summary", controller.stats);
router.get("/", controller.list);
router.post("/", controller.create);        // ← POST /api/complaints
router.get("/:id", controller.getOne);
router.patch("/:id/status", adminOnly, controller.updateStatus);
router.patch("/:id", controller.update);
router.delete("/:id", controller.remove);
---

4. JWT Middleware Verifies the User
File: server/middleware/auth.js

javascript// Lines 4-21: protect middleware
async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");
    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);  // Verify signature & expiry
    const user = await User.findById(payload.id).select("_id name email role");
    if (!user) return res.status(401).json({ success: false, message: "Account no longer exists." });

    req.user = user;  // Attach user to request
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid or expired token." });
  }
}

// Lines 23-28: adminOnly middleware
function adminOnly(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ success: false, message: "Administrator access required." });
  }
  next();
}
---

5. Controller Creates the Complaint
File: server/controllers/complaintController.js (lines 31-47)

javascriptexports.create = asyncHandler(async (req, res) => {
  const { title, description, category, location = "" } = req.body;

  // Server-side validation
  if (!title || String(title).trim().length < 5 || String(title).trim().length > 100) {
    return res.status(400).json({ success: false, message: "Title must be between 5 and 100 characters." });
  }
  if (!description || String(description).trim().length < 10 || String(description).trim().length > 2000) {
    return res.status(400).json({ success: false, message: "Description must be between 10 and 2000 characters." });
  }
  if (!allowedCategories.includes(category)) {
    return res.status(400).json({ success: false, message: "Choose a valid complaint category." });
  }

  // Create with authenticated user as submittedBy
  const complaint = await Complaint.create({
    title, description, category, location, submittedBy: req.user._id
  });

  const populated = await complaint.populate("submittedBy", "name email");
  res.status(201).json({ success: true, complaint: populated });
});
---

6. Mongoose Stores in MongoDB
File: server/models/Complaint.js

javascript// Lines 3-4: Enums
const categories = ["Hostel", "Classroom", "Laboratory", "Library", "Cafeteria", "Washroom", "Transport", "Other"];
const statuses = ["Pending", "In Progress", "Resolved"];

// Lines 6-13: Schema
const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 100 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  category: { type: String, required: true, enum: categories },
  location: { type: String, trim: true, maxlength: 120, default: "" },
  status: { type: String, enum: statuses, default: "Pending" },  // Defaults to "Pending"
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });  // Adds createdAt, updatedAt

// Lines 15-16: Indexes for query performance
complaintSchema.index({ submittedBy: 1, createdAt: -1 });
complaintSchema.index({ status: 1, category: 1 });
Document created in complaints collection:

json{
  "_id": ObjectId("..."),
  "title": "Water supply issue in hostel",
  "description": "No water in Block B rooms since morning...",
  "category": "Hostel",
  "location": "Block B, Room 204",
  "status": "Pending",
  "submittedBy": ObjectId("..."),  // Ref to User
  "createdAt": ISODate("2025-01-15T10:30:00Z"),
  "updatedAt": ISODate("2025-01-15T10:30:00Z")
}
---

7. Complaint Retrieved & Displayed on Dashboard
A. Dashboard Loads Stats + Recent Complaints
File: client/src/pages/Dashboard.jsx (lines 16-21)

javascriptuseEffect(() => {
  Promise.all([
    api.get("/complaints/stats/summary"),  // GET /api/complaints/stats/summary
    api.get("/complaints")                // GET /api/complaints
  ]).then(([s, c]) => {
    setStats(s.data.stats);
    setRecent(c.data.complaints.slice(0, 5));
  });
}, []);
B. Backend Stats Endpoint
File: server/controllers/complaintController.js (lines 93-102)

javascriptexports.stats = asyncHandler(async (req, res) => {
  const match = req.user.role === "admin" ? {} : { submittedBy: req.user._id };
  const [total, pending, inProgress, resolved] = await Promise.all([
    Complaint.countDocuments(match),
    Complaint.countDocuments({ ...match, status: "Pending" }),
    Complaint.countDocuments({ ...match, status: "In Progress" }),
    Complaint.countDocuments({ ...match, status: "Resolved" })
  ]);
  res.json({ success: true, stats: { total, pending, inProgress, resolved } });
});
C. Backend List Endpoint (with filters)
File: server/controllers/complaintController.js (lines 6-20)

javascriptexports.list = asyncHandler(async (req, res) => {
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
C. Frontend Renders (Complaints Page)
File: client/src/pages/Complaints.jsx (lines 21-28, 44-53)

javascriptasync function load() {
  setLoading(true); setError("");
  try {
    const { data } = await api.get("/complaints", { params: { search, status, category } });
    setItems(data.complaints);
  } catch (err) { setError(err.response?.data?.message || "Could not load complaints."); }
  finally { setLoading(false); }
}
// ...
<table>...</table>  // Renders with StatusBadge component
---

8. Administrator Updates Complaint Status
A. Frontend: Admin Selects New Status
File: client/src/pages/Complaints.jsx (lines 31-36)

javascriptasync function changeStatus(id, nextStatus) {
  try {
    await api.patch(`/complaints/${id}/status`, { status: nextStatus });  // PATCH /api/complaints/:id/status
    load();
  } catch (err) { setError(err.response?.data?.message || "Status update failed."); }
}

// Rendered in table (line 50):
<select className="status-select" value={item.status} onChange={e => changeStatus(item._id, e.target.value)}>
  {statuses.map(s => <option key={s}>{s}</option>)}
</select>
B. Route Requires Admin
File: server/routes/complaintRoutes.js (line 10)

javascriptrouter.patch("/:id/status", adminOnly, controller.updateStatus);  // adminOnly middleware
C. Controller Updates Status
File: server/controllers/complaintController.js (lines 81-91)

javascriptexports.updateStatus = asyncHandler(async (req, res) => {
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
D. Mongoose Updates Document
The findByIdAndUpdate with { new: true, runValidators: true }:

Finds complaint by _id
Updates status field (validated against enum)
Returns updated document
updatedAt timestamp auto-updated (from { timestamps: true })
---

Summary: File & Function Map
Step	File	Function/Component
1. Form	client/src/pages/NewComplaint.jsx	submit()
2. API Client	client/src/services/api.js	api.post() + interceptor
3. Routing	server/routes/complaintRoutes.js	router.post("/", controller.create)
4. Auth	server/middleware/auth.js	protect()
5. Controller	server/controllers/complaintController.js	create()
6. Model	server/models/Complaint.js	Complaint.create()
7a. Dashboard Stats	client/src/pages/Dashboard.jsx	useEffect → api.get("/complaints/stats/summary")
7b. List	client/src/pages/Complaints.jsx	load() → api.get("/complaints")
7c. Controller List	server/controllers/complaintController.js	list(), stats()
8. Admin Update	client/src/pages/Complaints.jsx	changeStatus() → api.patch("/:id/status")
8b. Route	server/routes/complaintRoutes.js	router.patch("/:id/status", adminOnly, updateStatus)
8c. Controller	server/controllers/complaintController.js	updateStatus()
8d. Model	server/models/Complaint.js	Complaint.findByIdAndUpdate()
---

Security Highlights
JWT in HttpOnly alternative: Token stored in localStorage (accessible to XSS) — consider HttpOnly cookies for production
Password hashing: bcrypt with cost factor 12 (server/controllers/authController.js line 34)
Rate limiting: 100 req/15min on auth, 300 req/15min on API (server/server.js lines 19-20)
Helmet + CORS: Security headers + restricted origin (server/server.js lines 12-17)
Role-based access: adminOnly middleware protects status updates
Ownership checks: Students can only edit/delete their own pending complaints
