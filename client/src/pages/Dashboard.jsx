import { useEffect, useState } from "react";
import { ClipboardList, Clock3, LoaderCircle, CheckCircle2, Plus, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0 });
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const admin = user.role === "admin";

  useEffect(() => {
    Promise.all([api.get("/complaints/stats/summary"), api.get("/complaints")])
      .then(([s, c]) => { setStats(s.data.stats); setRecent(c.data.complaints.slice(0, 5)); })
      .catch(err => setError(err.response?.data?.message || "Could not load dashboard data."))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Total complaints", value: stats.total, icon: ClipboardList, tone: "blue" },
    { label: "Pending review", value: stats.pending, icon: Clock3, tone: "amber" },
    { label: "In progress", value: stats.inProgress, icon: LoaderCircle, tone: "violet" },
    { label: "Resolved", value: stats.resolved, icon: CheckCircle2, tone: "green" }
  ];

  return <div className="page-stack">
    <section className="welcome-row"><div><span className="eyebrow">OVERVIEW</span><h2>Good to see you, {user.name.split(" ")[0]}.</h2><p className="muted">{admin ? "Here is what's happening across campus." : "Here is the latest on your campus requests."}</p></div>{!admin && <Link to="/new-complaint" className="primary-button"><Plus size={17} /> Raise a complaint</Link>}</section>
    {error && <div className="alert error">{error}</div>}
    <section className="stats-grid">{cards.map(({ label, value, icon: Icon, tone }) => <div className="stat-card" key={label}><div className={`stat-icon ${tone}`}><Icon size={20} /></div><div><p>{label}</p><strong>{loading ? "—" : value}</strong></div></div>)}</section>
    <section className="panel"><div className="panel-heading"><div><h3>Recent complaints</h3><p className="muted">The latest submitted requests</p></div><Link className="text-link" to="/complaints">View all <ArrowUpRight size={16} /></Link></div>
      {loading ? <div className="empty-state">Loading complaints...</div> : recent.length === 0 ? <div className="empty-state"><ClipboardList size={30} /><strong>No complaints yet</strong><span>When you submit a request, it will appear here.</span></div> :
        <div className="table-wrap"><table><thead><tr><th>Complaint</th>{admin && <th>Submitted by</th>}<th>Category</th><th>Date</th><th>Status</th></tr></thead><tbody>{recent.map(item => <tr key={item._id}><td><strong>{item.title}</strong><small>{item.location || "Location not specified"}</small></td>{admin && <td>{item.submittedBy?.name || "Student"}</td>}<td>{item.category}</td><td>{new Date(item.createdAt).toLocaleDateString()}</td><td><StatusBadge status={item.status} /></td></tr>)}</tbody></table></div>}
    </section>
    <div className="notice-strip"><div className="notice-dot" /><p><strong>CampusConnect tip</strong> — Include a clear description and location so the right team can respond faster.</p></div>
  </div>;
}
