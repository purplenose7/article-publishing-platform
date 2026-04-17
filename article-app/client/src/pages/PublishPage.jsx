import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";

export default function PublishPage() {
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [form, setForm] = useState({ title: "", topic_id: "", content: "" });
  const [customTopic, setCustomTopic] = useState("");
  const [showCustomTopic, setShowCustomTopic] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/publish/topics`, { headers }).then((r) => setTopics(r.data));
  }, []);

  const wordCount = form.content.trim() ? form.content.trim().split(/\s+/).length : 0;
  const readTime = Math.max(1, Math.round(wordCount / 200));

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const createTopicIfNeeded = async () => {
    if (!showCustomTopic || !customTopic.trim()) {
      return form.topic_id;
    }

    const res = await axios.post(
      `${API}/publish/topics`,
      { name: customTopic.trim() },
      { headers }
    );

    if (!topics.some((t) => t.id === res.data.id)) {
      setTopics((prev) => [...prev, res.data].sort((a, b) => a.name.localeCompare(b.name)));
    }

    return res.data.id;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const finalTopicId = await createTopicIfNeeded();

      await axios.post(
        `${API}/publish`,
        { ...form, topic_id: finalTopicId },
        { headers }
      );

      showToast("Article published!");
      setTimeout(() => navigate("/"), 1000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to publish");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      {toast && <div style={s.toast}>{toast}</div>}

      <div style={s.topBar}>
        <button onClick={() => navigate("/")} style={s.back}>← Cancel</button>
        <span style={s.logo}>✍️ Medium</span>
        <div style={s.topBarRight}>
          <span style={s.wordCount}>{wordCount} words · {readTime} min read</span>
          <button form="publish-form" type="submit" style={s.publishBtn} disabled={loading}>
            {loading ? "Publishing..." : "Publish"}
          </button>
        </div>
      </div>

      <div style={s.container}>
        <form id="publish-form" onSubmit={handleSubmit} style={s.form}>
          <input
            style={s.titleInput}
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />

          <select
            style={s.select}
            value={showCustomTopic ? "__custom__" : form.topic_id}
            onChange={(e) => {
              if (e.target.value === "__custom__") {
                setShowCustomTopic(true);
                setForm({ ...form, topic_id: "" });
              } else {
                setShowCustomTopic(false);
                setForm({ ...form, topic_id: e.target.value });
              }
            }}
            required={!showCustomTopic}
          >
            <option value="">Select a topic...</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
            <option value="__custom__">+ Add your own topic</option>
          </select>

          {showCustomTopic && (
            <input
              style={s.select}
              placeholder="Enter new topic name"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              required
            />
          )}

          <textarea
            style={s.contentArea}
            placeholder="Tell your story..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            rows={20}
          />

          {error && <p style={s.error}>{error}</p>}
        </form>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#fff", fontFamily: "Georgia, serif" },
  toast: { position: "fixed", bottom: "32px", left: "50%", transform: "translateX(-50%)", background: "#1a1a1a", color: "#fff", padding: "12px 24px", borderRadius: "4px", fontSize: "0.9rem", zIndex: 1000 },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 32px", borderBottom: "1px solid #e0e0e0" },
  back: { background: "none", border: "none", cursor: "pointer", fontSize: "0.9rem", color: "#6b6b6b" },
  logo: { fontSize: "1.3rem", fontWeight: "bold", letterSpacing: "-1px" },
  topBarRight: { display: "flex", alignItems: "center", gap: "16px" },
  wordCount: { fontSize: "0.82rem", color: "#aaa" },
  publishBtn: { padding: "8px 20px", background: "#1a8917", color: "#fff", border: "none", borderRadius: "20px", cursor: "pointer", fontSize: "0.9rem" },
  container: { maxWidth: "740px", margin: "0 auto", padding: "40px 24px" },
  form: { display: "flex", flexDirection: "column", gap: "16px" },
  titleInput: { padding: "0", border: "none", fontSize: "2rem", fontFamily: "Georgia, serif", fontWeight: "bold", outline: "none", color: "#1a1a1a", width: "100%" },
  select: { padding: "10px", border: "1px solid #e0e0e0", borderRadius: "4px", fontSize: "0.9rem", fontFamily: "inherit", background: "#fff", color: "#6b6b6b", width: "260px" },
  contentArea: { padding: "0", border: "none", fontSize: "1.1rem", fontFamily: "Georgia, serif", outline: "none", resize: "none", lineHeight: 1.8, color: "#1a1a1a", width: "100%" },
  error: { color: "#c0392b", fontSize: "0.85rem" }
};