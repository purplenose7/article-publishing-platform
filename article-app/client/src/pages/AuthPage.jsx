import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ username: "", email: "", password: "", bio: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const payload = isLogin
        ? { email: form.email, password: form.password }
        : { username: form.username, email: form.email, password: form.password, bio: form.bio };
      const res = await axios.post(`${API}${endpoint}`, payload);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.logo}>✍️ Medium</h1>
        <p style={styles.tagline}>{isLogin ? "Welcome back." : "Join the community."}</p>

        <div style={styles.toggle}>
          <button style={{ ...styles.toggleBtn, ...(isLogin ? styles.activeBtn : {}) }}
            onClick={() => { setIsLogin(true); setError(""); }}>Sign In</button>
          <button style={{ ...styles.toggleBtn, ...(!isLogin ? styles.activeBtn : {}) }}
            onClick={() => { setIsLogin(false); setError(""); }}>Sign Up</button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {!isLogin && (
            <input style={styles.input} name="username" placeholder="Username"
              value={form.username} onChange={handleChange} required />
          )}
          <input style={styles.input} name="email" type="email" placeholder="Email"
            value={form.email} onChange={handleChange} required />
          <input style={styles.input} name="password" type="password" placeholder="Password"
            value={form.password} onChange={handleChange} required />
          {!isLogin && (
            <textarea style={{ ...styles.input, height: "80px", resize: "none" }}
              name="bio" placeholder="Short bio (optional)"
              value={form.bio} onChange={handleChange} />
          )}
          {error && <p style={styles.error}>{error}</p>}
          <button style={styles.submitBtn} type="submit" disabled={loading}>
            {loading ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", display: "flex", alignItems: "center",
    justifyContent: "center", background: "#f9f9f9", fontFamily: "'Georgia', serif" },
  card: { background: "#fff", padding: "48px 40px", borderRadius: "4px",
    width: "100%", maxWidth: "400px", boxShadow: "0 1px 4px rgba(0,0,0,0.1)", textAlign: "center" },
  logo: { fontSize: "2rem", fontWeight: "bold", margin: "0 0 8px", letterSpacing: "-1px" },
  tagline: { color: "#6b6b6b", fontSize: "1rem", marginBottom: "28px" },
  toggle: { display: "flex", borderBottom: "1px solid #e0e0e0", marginBottom: "24px" },
  toggleBtn: { flex: 1, padding: "10px", border: "none", background: "none",
    cursor: "pointer", fontSize: "0.95rem", color: "#6b6b6b",
    borderBottom: "2px solid transparent", marginBottom: "-1px" },
  activeBtn: { color: "#000", borderBottom: "2px solid #000", fontWeight: "bold" },
  form: { display: "flex", flexDirection: "column", gap: "12px" },
  input: { padding: "12px 14px", border: "1px solid #d0d0d0", borderRadius: "4px",
    fontSize: "0.95rem", outline: "none", fontFamily: "inherit",
    width: "100%", boxSizing: "border-box" },
  error: { color: "#c0392b", fontSize: "0.85rem", margin: "0" },
  submitBtn: { padding: "12px", background: "#000", color: "#fff", border: "none",
    borderRadius: "4px", fontSize: "1rem", cursor: "pointer", marginTop: "8px" },
};