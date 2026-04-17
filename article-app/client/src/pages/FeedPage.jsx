import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";

export default function FeedPage() {
  const [tab, setTab] = useState("trending");
  const [articles, setArticles] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchArticles();
  }, [tab]);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      let url = tab === "trending"
        ? `${API}/articles/trending`
        : `${API}/articles/feed/${user.id}`;
      const res = await axios.get(url, { headers });
      setArticles(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.trim()) return fetchArticles();
    setLoading(true);
    try {
      const res = await axios.get(`${API}/articles/search?q=${search}`, { headers });
      setArticles(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div style={s.page}>
      <nav style={s.nav}>
        <h1 style={s.logo}>✍️ Medium</h1>
        <form onSubmit={handleSearch} style={s.searchForm}>
          <input style={s.searchInput} placeholder="Search articles, authors, topics..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <button type="submit" style={s.searchBtn}>Search</button>
        </form>
       <div style={s.navRight}>
  <span
    style={{ ...s.username, cursor: "pointer" }}
    onClick={() => navigate(`/profile/${user?.id}`)}
  >
    @{user?.username}
  </span>

  <button
    onClick={() => navigate("/history")}
    style={s.iconBtn}
    title="Recent activity"
  >
    🕘
  </button>

  <button
    onClick={() => navigate("/reading-list")}
    style={s.iconBtn}
    title="Reading list"
  >
    🔖
  </button>

  <button
    onClick={() => navigate("/settings")}
    style={s.iconBtn}
    title="Settings"
  >
    ⚙️
  </button>

  <button
    onClick={() => navigate("/publish")}
    style={{
      padding: "8px 18px",
      background: "#1a8917",
      color: "#fff",
      border: "none",
      borderRadius: "20px",
      cursor: "pointer",
      fontSize: "0.9rem"
    }}
  >
    + Write
  </button>

  <button onClick={handleLogout} style={s.logoutBtn}>
    Logout
  </button>
</div>
      </nav>

      <div style={s.tabs}>
        <button style={{ ...s.tab, ...(tab === "trending" ? s.activeTab : {}) }}
          onClick={() => { setTab("trending"); setSearch(""); }}>🔥 Trending</button>
        <button style={{ ...s.tab, ...(tab === "foryou" ? s.activeTab : {}) }}
          onClick={() => { setTab("foryou"); setSearch(""); }}>✨ For You</button>
      </div>

      <div style={s.feed}>
        {loading ? (
          <p style={s.msg}>Loading...</p>
        ) : articles.length === 0 ? (
          <p style={s.msg}>
            {tab === "foryou" ? "Follow some authors to see your personalised feed!" : "No articles found."}
          </p>
        ) : articles.map(a => (
          <div key={a.id} style={s.card} onClick={() => navigate(`/article/${a.id}`)}>
            <div style={s.meta}>
              <span style={s.author} onClick={(e) => { e.stopPropagation(); navigate(`/profile/${a.author_id}`); }}>@{a.username}</span>
              <span style={s.dot}>·</span>
              <span style={s.topic}>{a.topic}</span>
              <span style={s.dot}>·</span>
              <span style={s.time}>{a.read_time_mins} min read</span>
            </div>
            <h2 style={s.title}>{a.title}</h2>
            <div style={s.cardFooter}>
              <span style={s.date}>{new Date(a.published_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              {a.likes !== undefined && (
                <span style={s.stats}>❤️ {a.likes} · 🔖 {a.bookmarks}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#f9f9f9", fontFamily: "Georgia, serif" },
  nav: { display: "flex", alignItems: "center", gap: "16px", padding: "16px 32px",
    background: "#fff", borderBottom: "1px solid #e0e0e0", flexWrap: "wrap" },
  logo: { fontSize: "1.4rem", fontWeight: "bold", margin: 0, letterSpacing: "-1px" },
  searchForm: { display: "flex", flex: 1, gap: "8px", minWidth: "200px" },
  searchInput: { flex: 1, padding: "8px 12px", border: "1px solid #d0d0d0",
    borderRadius: "4px", fontSize: "0.9rem", fontFamily: "inherit" },
  searchBtn: { padding: "8px 16px", background: "#000", color: "#fff",
    border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "0.9rem" },
  navRight: { display: "flex", alignItems: "center", gap: "12px" },
  username: { color: "#6b6b6b", fontSize: "0.9rem" },
  logoutBtn: { padding: "6px 14px", background: "none", border: "1px solid #d0d0d0",
    borderRadius: "4px", cursor: "pointer", fontSize: "0.85rem" },
iconBtn: { background: "none", border: "none", cursor: "pointer", fontSize: "1.1rem", padding: "4px 8px" },
  tabs: { display: "flex", borderBottom: "1px solid #e0e0e0", background: "#fff",
    padding: "0 32px" },
  tab: { padding: "14px 20px", border: "none", background: "none", cursor: "pointer",
    fontSize: "0.95rem", color: "#6b6b6b", borderBottom: "2px solid transparent",
    marginBottom: "-1px" },
  activeTab: { color: "#000", borderBottom: "2px solid #000", fontWeight: "bold" },
  feed: { maxWidth: "700px", margin: "32px auto", padding: "0 16px" },
  card: { background: "#fff", borderRadius: "4px", padding: "28px 32px",
    marginBottom: "16px", boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
    cursor: "pointer", transition: "box-shadow 0.2s" },
  meta: { display: "flex", alignItems: "center", gap: "6px",
    marginBottom: "10px", fontSize: "0.85rem" },
  author: { color: "#000", fontWeight: "bold" },
  dot: { color: "#ccc" },
  topic: { color: "#6b6b6b", background: "#f0f0f0", padding: "2px 8px",
    borderRadius: "12px", fontSize: "0.8rem" },
  time: { color: "#6b6b6b" },
  title: { fontSize: "1.25rem", fontWeight: "bold", margin: "0 0 16px",
    lineHeight: 1.3, color: "#1a1a1a" },
  cardFooter: { display: "flex", justifyContent: "space-between",
    alignItems: "center", fontSize: "0.85rem" },
  date: { color: "#6b6b6b" },
  stats: { color: "#6b6b6b" },
  msg: { textAlign: "center", color: "#6b6b6b", marginTop: "60px", fontSize: "1rem" },
};