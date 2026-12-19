import { useEffect, useState } from "react";
import { Search, Plus, Trash2, ClipboardList, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

const categories = ["Hostel", "Classroom", "Laboratory", "Library", "Cafeteria", "Washroom", "Transport", "Other"];
const statuses = ["Pending", "In Progress", "Resolved"];

export default function Complaints() {
  const { user } = useAuth();
  const admin = user.role === "admin";
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true); setError("");
    try {
      const { data } = await api.get("/complaints", { params: { search, status, category } });
      setItems(data.complaints);
    } catch (err) { setError(err.response?.data?.message || "Could not load complaints."); }
    finally { setLoading(false); }
  }
  useEffect(() => { const timer = setTimeout(load, 250); return () => clearTimeout(timer); }, [search, status, category]);

  async function changeStatus(id, nextStatus) {
    try {
      await api.patch(`/complaints/${id}/status`, { status: nextStatus });
      load();
    } catch (err) { setError(err.response?.data?.message || "Status update failed."); }
  }

  async function remove(id) {
    if (!window.confirm("Delete this pending complaint?")) return;
    try { await api.delete(`/complaints/${id}`); load(); }
    catch (err) { setError(err.response?.data?.message || "Could not delete complaint."); }
  }

  return <div className="page-stack">
    <section className="welcome-row"><div><span className="eyebrow">REQUEST MANAGEMENT</span><h2>{admin ? "All complaints" : "My complaints"}</h2><p className="muted">{admin ? "Review and update requests submitted by students." : "Track the progress of the issues you have reported."}</p></div>{!admin && <Link to="/new-complaint" className="primary-button"><Plus size={17} /> New complaint</Link>}</section>
    <section className="panel">
      <div className="filters"><div className="search-box"><Search size={17} /><input placeholder="Search complaints..." value={search} onChange={e => setSearch(e.target.value)} /></div><select value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}</select><select value={category} onChange={e => setCategory(e.target.value)}><option value="">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select><button className="icon-button" onClick={load} title="Refresh"><RefreshCw size={17} /></button></div>
      {error && <div className="alert error">{error}</div>}
      {loading ? <div className="empty-state">Loading complaints...</div> : items.length === 0 ? <div className="empty-state"><ClipboardList size={30} /><strong>No matching complaints</strong><span>Try changing your filters or submit a new complaint.</span></div> :
      <div className="table-wrap"><table><thead><tr><th>Complaint</th>{admin && <th>Student</th>}<th>Category</th><th>Submitted</th><th>Status</th>{admin && <th>Update status</th>}{!admin && <th>Action</th>}</tr></thead><tbody>{items.map(item => <tr key={item._id}><td><strong>{item.title}</strong><small>{item.location || "Location not specified"}</small><small className="description-preview">{item.description}</small></td>{admin && <td>{item.submittedBy?.name}<small>{item.submittedBy?.email}</small></td>}<td>{item.category}</td><td>{new Date(item.createdAt).toLocaleDateString()}</td><td><StatusBadge status={item.status} /></td>{admin && <td><select className="status-select" value={item.status} onChange={e => changeStatus(item._id, e.target.value)}>{statuses.map(s => <option key={s}>{s}</option>)}</select></td>}{!admin && <td>{item.status === "Pending" ? <button className="delete-button" onClick={() => remove(item._id)} title="Delete pending complaint"><Trash2 size={16} /></button> : <span className="muted">Locked</span>}</td>}</tr>)}</tbody></table></div>}
      <div className="table-foot">{items.length} {items.length === 1 ? "request" : "requests"} shown (maximum 200)</div>
    </section>
  </div>;
}
