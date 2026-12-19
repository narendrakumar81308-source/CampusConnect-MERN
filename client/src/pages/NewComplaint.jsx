import { useState } from "react";
import { ArrowLeft, Send } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const categories = ["Hostel", "Classroom", "Laboratory", "Library", "Cafeteria", "Washroom", "Transport", "Other"];

export default function NewComplaint() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", category: "", location: "", description: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      await api.post("/complaints", form);
      navigate("/complaints", { state: { message: "Your complaint has been submitted." } });
    } catch (err) { setError(err.response?.data?.message || "Could not submit complaint."); }
    finally { setBusy(false); }
  }

  return <div className="page-stack narrow-page">
    <Link to="/dashboard" className="back-link"><ArrowLeft size={16} /> Back to dashboard</Link>
    <section className="panel form-panel"><span className="eyebrow">NEW REQUEST</span><h2>Raise a complaint</h2><p className="muted">Tell us what needs attention. Your request will be sent to the campus administration.</p>
      <form onSubmit={submit} className="form-stack complaint-form">
        <label>Complaint title<input required minLength="5" maxLength="100" placeholder="e.g. Water supply issue in hostel" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /><small>5–100 characters</small></label>
        <label>Category<select required value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option value="">Select a category</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
        <label>Location <span className="optional">(optional)</span><input maxLength="120" placeholder="e.g. Block B, Room 204" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} /></label>
        <label>Description<textarea required minLength="10" maxLength="2000" rows="6" placeholder="Describe the issue clearly, including any details that may help..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /><small>{form.description.length}/2000 characters</small></label>
        {error && <div className="alert error">{error}</div>}
        <div className="form-actions"><Link to="/complaints" className="secondary-button">Cancel</Link><button className="primary-button" disabled={busy}><Send size={16} /> {busy ? "Submitting..." : "Submit complaint"}</button></div>
      </form>
    </section>
  </div>;
}
