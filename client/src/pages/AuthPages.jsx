import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const user = await login(form);
      navigate(user.role === "admin" ? "/dashboard" : "/dashboard");
    } catch (err) { setError(err.response?.data?.message || "Unable to sign in. Check the API connection."); }
    finally { setBusy(false); }
  }

  return <AuthShell title="Welcome back" subtitle="Sign in to manage your campus requests">
    <form onSubmit={submit} className="form-stack">
      <label>Email address<input type="email" required autoComplete="email" placeholder="you@college.edu" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
      <label>Password<input type="password" required autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>
      {error && <div className="alert error">{error}</div>}
      <button className="primary-button full-button" disabled={busy}>{busy ? "Signing in..." : "Sign in"} <ArrowRight size={17} /></button>
    </form>
    <p className="auth-switch">New to CampusConnect? <Link to="/register">Create an account</Link></p>
  </AuthShell>;
}

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setError("");
    if (form.password !== form.confirm) return setError("Passwords do not match.");
    setBusy(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate("/dashboard");
    } catch (err) { setError(err.response?.data?.message || "Unable to create account."); }
    finally { setBusy(false); }
  }

  return <AuthShell title="Create your account" subtitle="Join your campus community">
    <form onSubmit={submit} className="form-stack">
      <label>Full name<input required minLength="2" maxLength="60" placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
      <label>College email<input type="email" required placeholder="you@college.edu" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
      <label>Password<input type="password" required minLength="8" maxLength="72" autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>
      <label>Confirm password<input type="password" required autoComplete="new-password" placeholder="Re-enter password" value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} /></label>
      {error && <div className="alert error">{error}</div>}
      <button className="primary-button full-button" disabled={busy}>{busy ? "Creating account..." : "Create account"} <ArrowRight size={17} /></button>
    </form>
    <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
  </AuthShell>;
}

function AuthShell({ title, subtitle, children }) {
  return <div className="auth-page"><div className="auth-brand"><span className="brand-icon"><GraduationCap size={23} /></span>Campus<span className="brand-accent">Connect</span></div><div className="auth-card"><div className="auth-mark"><GraduationCap size={25} /></div><h1>{title}</h1><p className="muted">{subtitle}</p>{children}</div><p className="auth-footer">A better campus experience starts with being heard.</p></div>;
}
