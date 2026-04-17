import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";

export default function ProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [following, setFollowing] = useState(false);
  const [followers, setFollowers] = useState([]);
  const [followingUsers, setFollowingUsers] = useState([]);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));
  const headers = { Authorization: `Bearer ${token}` };
  const isSelf = String(user?.id) === String(id);

  useEffect(() => {
    fetchProfile();
    fetchLists();
  }, [id]);

  const fetchProfile = async () => {
    try {
      const res = await axios.get(`${API}/users/${id}`, { headers });
      setData(res.data);
      setFollowing(res.data.isFollowing);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLists = async () => {
    try {
      const [followersRes, followingRes] = await Promise.all([
        axios.get(`${API}/users/${id}/followers`, { headers }),
        axios.get(`${API}/users/${id}/following`, { headers })
      ]);
      setFollowers(followersRes.data);
      setFollowingUsers(followingRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFollow = async () => {
    try {
      await axios.post(`${API}/users/${id}/follow`, {}, { headers });
      setFollowing((p) => !p);
      fetchProfile();
      fetchLists();
    } catch (err) {
      console.error(err);
    }
  };

  if (!data) return <div style={{ padding: 40, fontFamily: "Georgia" }}>Loading...</div>;

  const { user: profile, articles, followerCount, followingCount } = data;

  return (
    <div style={s.page}>
      <div style={s.topBar}>
        <button onClick={() => navigate("/")} style={s.back}>← Back to feed</button>
        <span style={s.logo}>✍️ Medium</span>
      </div>

      <div style={s.container}>
        <div style={s.profileHeader}>
          <div style={s.avatar}>{profile.username[0].toUpperCase()}</div>

          <div style={s.profileInfo}>
            <h1 style={s.username}>@{profile.username}</h1>
            <p style={s.bio}>{profile.bio || "No bio yet."}</p>

            <div style={s.stats}>
              <span><strong>{followerCount}</strong> followers</span>
              <span style={s.dot}>·</span>
              <span><strong>{followingCount}</strong> following</span>
              <span style={s.dot}>·</span>
              <span><strong>{articles.length}</strong> articles</span>
            </div>
          </div>

          {!isSelf && (
            <button onClick={handleFollow} style={{ ...s.followBtn, ...(following ? s.followingBtn : {}) }}>
              {following ? "Following" : "Follow"}
            </button>
          )}
        </div>

        <hr style={s.divider} />

        <div style={s.listsGrid}>
          <div style={s.listBox}>
            <h2 style={s.sectionTitle}>Followers</h2>
            {followers.length === 0 ? (
              <p style={s.empty}>No followers yet.</p>
            ) : followers.map((u) => (
              <div key={u.id} style={s.userRow} onClick={() => navigate(`/profile/${u.id}`)}>
                <span style={s.userName}>@{u.username}</span>
                <span style={s.userBio}>{u.bio || "No bio"}</span>
              </div>
            ))}
          </div>

          <div style={s.listBox}>
            <h2 style={s.sectionTitle}>Following</h2>
            {followingUsers.length === 0 ? (
              <p style={s.empty}>Not following anyone yet.</p>
            ) : followingUsers.map((u) => (
              <div key={u.id} style={s.userRow} onClick={() => navigate(`/profile/${u.id}`)}>
                <span style={s.userName}>@{u.username}</span>
                <span style={s.userBio}>{u.bio || "No bio"}</span>
              </div>
            ))}
          </div>
        </div>

        <hr style={s.divider} />

        <h2 style={s.sectionTitle}>Articles by @{profile.username}</h2>

        {articles.length === 0 ? (
          <p style={s.empty}>No articles published yet.</p>
        ) : articles.map((a) => (
          <div key={a.id} style={s.card} onClick={() => navigate(`/article/${a.id}`)}>
            <div style={s.cardMeta}>
              <span style={s.topicBadge}>{a.topic}</span>
              <span style={s.readTime}>{a.read_time_mins} min read</span>
            </div>
            <h3 style={s.cardTitle}>{a.title}</h3>
            <span style={s.cardDate}>
              {new Date(a.published_date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
              })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#f9f9f9", fontFamily: "Georgia, serif" },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 32px", borderBottom: "1px solid #e0e0e0", background: "#fff" },
  back: { background: "none", border: "none", cursor: "pointer", fontSize: "0.9rem", color: "#6b6b6b" },
  logo: { fontSize: "1.3rem", fontWeight: "bold", letterSpacing: "-1px" },
  container: { maxWidth: "900px", margin: "48px auto", padding: "0 24px" },
  profileHeader: { display: "flex", gap: "24px", alignItems: "flex-start", marginBottom: "32px" },
  avatar: { width: "72px", height: "72px", borderRadius: "50%", background: "#1a1a1a", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.8rem", fontWeight: "bold", flexShrink: 0 },
  profileInfo: { flex: 1 },
  username: { fontSize: "1.5rem", fontWeight: "bold", margin: "0 0 8px" },
  bio: { color: "#6b6b6b", margin: "0 0 12px", fontSize: "0.95rem", lineHeight: 1.5 },
  stats: { display: "flex", gap: "8px", fontSize: "0.9rem", color: "#6b6b6b", alignItems: "center", flexWrap: "wrap" },
  dot: { color: "#ccc" },
  followBtn: { padding: "10px 24px", background: "#000", color: "#fff", border: "none", borderRadius: "20px", cursor: "pointer", fontSize: "0.9rem", fontFamily: "inherit", flexShrink: 0 },
  followingBtn: { background: "#fff", color: "#000", border: "1px solid #000" },
  divider: { border: "none", borderTop: "1px solid #e0e0e0", margin: "32px 0" },
  listsGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" },
  listBox: { background: "#fff", borderRadius: "4px", padding: "20px 22px", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" },
  sectionTitle: { fontSize: "1.1rem", fontWeight: "bold", marginBottom: "16px" },
  empty: { color: "#aaa", fontStyle: "italic" },
  userRow: { padding: "10px 0", borderBottom: "1px solid #f0f0f0", cursor: "pointer", display: "flex", flexDirection: "column", gap: "4px" },
  userName: { fontWeight: "bold" },
  userBio: { color: "#6b6b6b", fontSize: "0.85rem" },
  card: { background: "#fff", padding: "24px 28px", borderRadius: "4px", marginBottom: "12px", cursor: "pointer", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" },
  cardMeta: { display: "flex", gap: "10px", alignItems: "center", marginBottom: "8px" },
  topicBadge: { background: "#f0f0f0", padding: "2px 10px", borderRadius: "12px", fontSize: "0.78rem", color: "#555" },
  readTime: { fontSize: "0.82rem", color: "#6b6b6b" },
  cardTitle: { margin: "0 0 10px", fontSize: "1.1rem", fontWeight: "bold", color: "#1a1a1a" },
  cardDate: { fontSize: "0.82rem", color: "#aaa" }
};