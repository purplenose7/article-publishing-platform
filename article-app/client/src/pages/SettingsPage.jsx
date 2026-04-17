import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";

export default function SettingsPage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };
  const [bio, setBio] = useState(user?.bio || "");
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    axios.get(`${API}/users/${user.id}/preferences`, { headers })
      .then(r => setEmailNotifs(r.data.send_email_notifications ?? true))
      .catch(console.error);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await axios.put(`${API}/users/${user.id}`, { bio, send_email_notifications: emailNotifs }, { headers });
      const updated = { ...user, bio };
      localStorage.setItem("user", JSON.stringify(updated));
      showToast("Settings saved!");
    } catch (err) {
      showToast("Failed to save");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      {toast && <div style={s.toast}>{toast}</div>}

      <div style={s.topBar}>
        <button onClick={() => navigate("/")} style={s.back}>← Back to feed</button>
        <span style={s.logo}>✍️ Medium</span>
      </div>

      <div style={s.container}>
        <h1 style={s.heading}>Settings</h1>

        <div style={s.section}>
          <h2 style={s.sectionTitle}>Profile</h2>
          <div style={s.avatar}>{user?.username[0].toUpperCase()}</div>
          <p style={s.username}>@{user?.username}</p>

          <label style={s.label}>Bio</label>
          <textarea style={s.textarea} rows={4}
            placeholder="Tell readers about yourself..."
            value={bio} onChange={e => setBio(e.target.value)} />
        </div>

        <div style={s.section}>
          <h2 style={s.sectionTitle}>Notifications</h2>
          <div style={s.toggleRow}>
            <div>
              <p style={s.toggleLabel}>Email notifications</p>
              <p style={s.toggleSub}>Get notified about new articles from authors you follow</p>
            </div>
            <div style={{ ...s.toggleTrack, background: emailNotifs ? "#1a8917" : "#d0d0d0" }}
              onClick={() => setEmailNotifs(p => !p)}>
              <div style={{ ...s.toggleThumb, transform: emailNotifs ? "translateX(22px)" : "translateX(2px)" }} />
            </div>
          </div>
        </div>

        <button onClick={handleSave} style={s.saveBtn} disabled={loading}>
          {loading ? "Saving..." : "Save changes"}
        </button>

        <div style={s.section}>
          <h2 style={{ ...s.sectionTitle, color: "#c0392b" }}>Account</h2>
          <button onClick={() => { localStorage.clear(); navigate("/login"); }} style={s.logoutBtn}>
            Sign out of Medium
          </button>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#f9f9f9", fontFamily: "Georgia, serif" },
  toast: { position: "fixed", bottom: "32px", left: "50%", transform: "translateX(-50%)",
    background: "#1a1a1a", color: "#fff", padding: "12px 24px", borderRadius: "4px",
    fontSize: "0.9rem", zIndex: 1000 },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "16px 32px", borderBottom: "1px solid #e0e0e0", background: "#fff" },
  back: { background: "none", border: "none", cursor: "pointer", fontSize: "0.9rem", color: "#6b6b6b" },
  logo: { fontSize: "1.3rem", fontWeight: "bold", letterSpacing: "-1px" },
  container: { maxWidth: "600px", margin: "48px auto", padding: "0 24px" },
  heading: { fontSize: "1.8rem", fontWeight: "bold", marginBottom: "32px" },
  section: { background: "#fff", borderRadius: "4px", padding: "28px 32px",
    marginBottom: "16px", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" },
  sectionTitle: { fontSize: "1rem", fontWeight: "bold", marginBottom: "20px", marginTop: 0 },
  avatar: { width: "56px", height: "56px", borderRadius: "50%", background: "#1a1a1a",
    color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "1.4rem", fontWeight: "bold", marginBottom: "8px" },
  username: { color: "#6b6b6b", fontSize: "0.9rem", margin: "0 0 20px" },
  label: { display: "block", fontSize: "0.85rem", color: "#6b6b6b", marginBottom: "8px" },
  textarea: { width: "100%", padding: "12px", border: "1px solid #d0d0d0",
    borderRadius: "4px", fontSize: "0.95rem", fontFamily: "Georgia, serif",
    resize: "vertical", boxSizing: "border-box" },
  toggleRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  toggleLabel: { margin: "0 0 4px", fontSize: "0.95rem", fontWeight: "bold" },
  toggleSub: { margin: 0, color: "#6b6b6b", fontSize: "0.85rem" },
  toggleTrack: { width: "46px", height: "26px", borderRadius: "13px", cursor: "pointer",
    position: "relative", transition: "background 0.2s", flexShrink: 0 },
  toggleThumb: { position: "absolute", top: "2px", width: "22px", height: "22px",
    borderRadius: "50%", background: "#fff", transition: "transform 0.2s",
    boxShadow: "0 1px 3px rgba(0,0,0,0.2)" },
  saveBtn: { padding: "12px 32px", background: "#000", color: "#fff", border: "none",
    borderRadius: "4px", cursor: "pointer", fontSize: "1rem", marginBottom: "16px" },
  logoutBtn: { padding: "10px 20px", background: "none", border: "1px solid #c0392b",
    color: "#c0392b", borderRadius: "4px", cursor: "pointer", fontSize: "0.9rem" },
};