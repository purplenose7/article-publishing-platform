import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";

export default function ReadingHistoryPage() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios
      .get(`${API}/articles/history/${user.id}`, { headers })
      .then((res) => setArticles(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user.id]);

  return (
    <div style={s.page}>
      <div style={s.topBar}>
        <button onClick={() => navigate("/")} style={s.back}>← Back to feed</button>
        <span style={s.logo}>✍️ Medium</span>
      </div>

      <div style={s.container}>
        <h1 style={s.heading}>🕘 Recent Activity</h1>
        <p style={s.sub}>Articles you have read recently</p>

        {loading ? (
          <p style={s.msg}>Loading...</p>
        ) : articles.length === 0 ? (
          <p style={s.msg}>No reading history yet.</p>
        ) : (
          articles.map((a) => (
            <div key={`${a.id}-${a.read_on}`} style={s.card} onClick={() => navigate(`/article/${a.id}`)}>
              <div style={s.meta}>
                <span style={s.author}>@{a.username}</span>
                <span style={s.dot}>·</span>
                <span style={s.topic}>{a.topic}</span>
                <span style={s.dot}>·</span>
                <span style={s.time}>{a.read_time_mins} min read</span>
              </div>

              <h2 style={s.title}>{a.title}</h2>

              <div style={s.footer}>
                <span style={s.date}>
                  Read on {new Date(a.read_on).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                  })}
                </span>
                <span style={s.stats}>
                  {a.is_liked ? "❤️ Liked" : "🤍 Not liked"} · {a.is_bookmarked ? "🔖 Saved" : "📄 Unsaved"}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#f9f9f9", fontFamily: "Georgia, serif" },
  topBar: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "16px 32px", borderBottom: "1px solid #e0e0e0", background: "#fff"
  },
  back: { background: "none", border: "none", cursor: "pointer", fontSize: "0.9rem", color: "#6b6b6b" },
  logo: { fontSize: "1.3rem", fontWeight: "bold", letterSpacing: "-1px" },
  container: { maxWidth: "720px", margin: "48px auto", padding: "0 24px" },
  heading: { fontSize: "1.8rem", fontWeight: "bold", marginBottom: "8px" },
  sub: { color: "#6b6b6b", marginBottom: "28px" },
  msg: { textAlign: "center", color: "#6b6b6b", marginTop: "40px" },
  card: {
    background: "#fff", borderRadius: "4px", padding: "24px 28px",
    marginBottom: "14px", cursor: "pointer", boxShadow: "0 1px 3px rgba(0,0,0,0.06)"
  },
  meta: { display: "flex", alignItems: "center", gap: "6px", marginBottom: "10px", fontSize: "0.85rem" },
  author: { fontWeight: "bold" },
  dot: { color: "#ccc" },
  topic: { background: "#f0f0f0", padding: "2px 8px", borderRadius: "12px", fontSize: "0.78rem", color: "#555" },
  time: { color: "#6b6b6b" },
  title: { fontSize: "1.15rem", fontWeight: "bold", margin: "0 0 12px", color: "#1a1a1a" },
  footer: { display: "flex", justifyContent: "space-between", gap: "12px", fontSize: "0.84rem", color: "#6b6b6b", flexWrap: "wrap" },
  date: { color: "#6b6b6b" },
  stats: { color: "#6b6b6b" }
};