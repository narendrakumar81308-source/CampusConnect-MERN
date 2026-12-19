import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, ClipboardList, PlusCircle, LogOut, GraduationCap, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const admin = user?.role === "admin";
  function handleLogout() { logout(); navigate("/login"); }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-icon"><GraduationCap size={22} /></span><span>Campus<span className="brand-accent">Connect</span></span></div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          <NavLink to="/dashboard"><LayoutDashboard size={18} /> Dashboard</NavLink>
          <NavLink to="/complaints"><ClipboardList size={18} /> {admin ? "All complaints" : "My complaints"}</NavLink>
          {!admin && <NavLink to="/new-complaint"><PlusCircle size={18} /> New complaint</NavLink>}
        </nav>
        <div className="sidebar-bottom">
          <div className="profile-chip"><div className="avatar">{user?.name?.charAt(0)?.toUpperCase()}</div><div className="profile-text"><strong>{user?.name}</strong><span>{admin ? "Administrator" : "Student"}</span></div>{admin && <ShieldCheck size={17} className="admin-icon" />}</div>
          <button className="logout-button" onClick={handleLogout}><LogOut size={17} /> Sign out</button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar"><div><span className="eyebrow">CAMPUS SERVICES</span><h1>{admin ? "Administration portal" : "Student portal"}</h1></div><div className="topbar-user"><span className="online-dot" /> Online</div></header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
