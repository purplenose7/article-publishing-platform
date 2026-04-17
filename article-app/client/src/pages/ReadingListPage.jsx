import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";

export default function ReadingListPage() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/articles/bookmarks/${user.id}`, { headers })
      .then(r => setArticles(r.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={s.page}>
      <div style={s.topBar}>
        <button onClick={() => navigate("/")} style={s.back}>← Back to feed</button>
        <span style={s.logo}>✍️ Medium</span>
      </div>

      <div style={s.container}>
        <h1 style={s.heading}>🔖 Reading List</h1>
        <p style={s.sub}>{articles.length} saved article{articles.length !== 1 ? 's' : ''}</p>

        {loading ? (
          <>
            {[1,2,3].map(i => <div key={i} style={s.skeleton} />)}
          </>
        ) : articles.length === 0 ? (
          <div style={s.empty}>
            <p style={s.emptyTitle}>Nothing saved yet</p>
            <p style={s.emptySubtitle}>Click the 🔖 Save button on any article to add it here.</p>
            <button onClick={() => navigate("/")} style={s.browseBtn}>Browse articles</button>
          </div>
        ) : articles.map(a => (
          <div key={a.id} style={s.card} onClick={() => navigate(`/article/${a.id}`)}>
            <div style={s.cardMeta}>
              <span style={s.author} onClick={e => { e.stopPropagation(); navigate(`/profile/${a.author_id}`); }}>
                @{a.username}
              </span>
              <span style={s.dot}>·</span>
              <span style={s.topic}>{a.topic}</span>
              <span style={s.dot}>·</span>
              <span style={s.time}>{a.read_time_mins} min read</span>
            </div>
            <h2 style={s.title}>{a.title}</h2>
            <span style={s.date}>{new Date(a.published_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#f9f9f9", fontFamily: "Georgia, serif" },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "16px 32px", borderBottom: "1px solid #e0e0e0", background: "#fff" },
  back: { background: "none", border: "none", cursor: "pointer", fontSize: "0.9rem", color: "#6b6b6b" },
  logo: { fontSize: "1.3rem", fontWeight: "bold", letterSpacing: "-1px" },
  container: { maxWidth: "700px", margin: "48px auto", padding: "0 24px" },
  heading: { fontSize: "1.8rem", fontWeight: "bold", margin: "0 0 8px" },
  sub: { color: "#6b6b6b", fontSize: "0.9rem", marginBottom: "32px" },
  skeleton: { height: "100px", background: "#e0e0e0", borderRadius: "4px",
    marginBottom: "12px", animation: "pulse 1.5s ease-in-out infinite" },
  empty: { textAlign: "center", padding: "80px 0" },
  emptyTitle: { fontSize: "1.2rem", fontWeight: "bold", margin: "0 0 8px" },
  emptySubtitle: { color: "#6b6b6b", margin: "0 0 24px" },
  browseBtn: { padding: "10px 24px", background: "#000", color: "#fff",
    border: "none", borderRadius: "20px", cursor: "pointer", fontSize: "0.9rem" },
  card: { background: "#fff", padding: "24px 28px", borderRadius: "4px",
    marginBottom: "12px", cursor: "pointer", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" },
  cardMeta: { display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px", fontSize: "0.85rem" },
  author: { fontWeight: "bold", cursor: "pointer" },
  dot: { color: "#ccc" },
  topic: { background: "#f0f0f0", padding: "2px 8px", borderRadius: "12px", fontSize: "0.78rem", color: "#555" },
  time: { color: "#6b6b6b" },
  title: { fontSize: "1.15rem", fontWeight: "bold", margin: "0 0 10px", color: "#1a1a1a" },
  date: { fontSize: "0.82rem", color: "#aaa" },
};