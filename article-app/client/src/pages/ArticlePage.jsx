import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";

export default function ArticlePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [article, setArticle] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [posting, setPosting] = useState(false);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchArticle();
    fetchComments();
    markRead();
  }, [id]);

  const fetchArticle = async () => {
    try {
      const res = await axios.get(`${API}/articles/${id}`, { headers });
      setArticle(res.data);
      setLiked(!!res.data.is_liked);
      setBookmarked(!!res.data.is_bookmarked);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchComments = async () => {
    try {
      const res = await axios.get(`${API}/comments/${id}`, { headers });
      setComments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const markRead = async () => {
    try {
      await axios.post(`${API}/articles/${id}/read`, {}, { headers });
    } catch (err) {
      console.error(err);
    }
  };

  const handleInteraction = async (type) => {
    try {
      await axios.post(`${API}/articles/${id}/interact`, { type }, { headers });
      if (type === "like") setLiked((p) => !p);
      if (type === "bookmark") setBookmarked((p) => !p);
    } catch (err) {
      console.error(err);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setPosting(true);
    try {
      const res = await axios.post(
        `${API}/comments/${id}`,
        { content: newComment.trim(), parent_comment_id: replyTo?.id || null },
        { headers }
      );

      setComments((prev) => [
        ...prev,
        {
          ...res.data,
          username: user.username,
          user_id: user.id
        }
      ]);

      setNewComment("");
      setReplyTo(null);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Failed to post comment");
    } finally {
      setPosting(false);
    }
  };

  if (!article) {
    return <div style={{ padding: 40, fontFamily: "Georgia" }}>Loading...</div>;
  }

  return (
    <div style={s.page}>
      <div style={s.topBar}>
        <button onClick={() => navigate("/")} style={s.back}>← Back to feed</button>
        <span style={s.logo}>✍️ Medium</span>
      </div>

      <div style={s.container}>
        <div style={s.topicBadge}>{article.topic}</div>
        <h1 style={s.title}>{article.title}</h1>

        <div style={s.authorRow}>
          <span style={s.authorLink} onClick={() => navigate(`/profile/${article.author_id}`)}>
            @{article.username}
          </span>
          <span style={s.dot}>·</span>
          <span style={s.meta}>{article.read_time_mins} min read</span>
          <span style={s.dot}>·</span>
          <span style={s.meta}>
            {new Date(article.published_date).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric"
            })}
          </span>
        </div>

        <div style={s.actions}>
          <button
            type="button"
            onClick={() => handleInteraction("like")}
            style={{ ...s.actionBtn, color: liked ? "#e74c3c" : "#6b6b6b" }}
          >
            {liked ? "❤️" : "🤍"} Like
          </button>

          <button
            type="button"
            onClick={() => handleInteraction("bookmark")}
            style={{ ...s.actionBtn, color: bookmarked ? "#f39c12" : "#6b6b6b" }}
          >
            {bookmarked ? "🔖" : "📄"} {bookmarked ? "Saved" : "Save"}
          </button>
        </div>

        <div style={s.body}>
          {article.content ? (
            <div style={s.content}>{article.content}</div>
          ) : (
            <p style={s.placeholder}>✦ No content yet.</p>
          )}
        </div>

        <hr style={s.divider} />

        <h3 style={s.commentsTitle}>Responses ({comments.length})</h3>

        {replyTo && (
          <div style={s.replyBanner}>
            Replying to @{replyTo.username}
            <button style={s.cancelReplyBtn} onClick={() => setReplyTo(null)}>Cancel</button>
          </div>
        )}

        <form onSubmit={handleComment} style={s.commentForm}>
          <textarea
            style={s.commentInput}
            placeholder="What are your thoughts?"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
          />
          <button type="submit" style={s.commentBtn} disabled={posting}>
            {posting ? "Posting..." : "Respond"}
          </button>
        </form>

        <div style={s.commentsList}>
          {comments.map((c) => (
            <div key={c.id} style={{ ...s.commentCard, marginLeft: c.parent_comment_id ? 32 : 0 }}>
              <div style={s.commentMeta}>
                <span style={s.commentAuthor}>@{c.username}</span>
                <span style={s.commentDate}>
                  {c.commented_on
                    ? new Date(c.commented_on).toLocaleDateString()
                    : "Just now"}
                </span>
              </div>

              <p style={s.commentContent}>{c.content}</p>

              <button style={s.replyBtn} onClick={() => setReplyTo(c)}>
                Reply
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#fff", fontFamily: "Georgia, serif" },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 32px", borderBottom: "1px solid #e0e0e0" },
  back: { background: "none", border: "none", cursor: "pointer", fontSize: "0.9rem", color: "#6b6b6b" },
  logo: { fontSize: "1.3rem", fontWeight: "bold", letterSpacing: "-1px" },
  container: { maxWidth: "680px", margin: "48px auto", padding: "0 24px" },
  topicBadge: { display: "inline-block", background: "#f0f0f0", padding: "4px 12px", borderRadius: "12px", fontSize: "0.8rem", color: "#555", marginBottom: "16px" },
  title: { fontSize: "2rem", fontWeight: "bold", lineHeight: 1.25, margin: "0 0 20px", color: "#1a1a1a" },
  authorRow: { display: "flex", alignItems: "center", gap: "8px", marginBottom: "24px", fontSize: "0.9rem" },
  authorLink: { color: "#000", fontWeight: "bold", cursor: "pointer", textDecoration: "underline" },
  dot: { color: "#ccc" },
  meta: { color: "#6b6b6b" },
  actions: { display: "flex", gap: "12px", marginBottom: "32px" },
  actionBtn: { background: "none", border: "1px solid #e0e0e0", borderRadius: "20px", padding: "8px 16px", cursor: "pointer", fontSize: "0.9rem", fontFamily: "inherit" },
  body: { minHeight: "200px", marginBottom: "40px" },
  placeholder: { color: "#aaa", fontStyle: "italic", lineHeight: 1.8, border: "1px dashed #e0e0e0", padding: "32px", borderRadius: "4px", textAlign: "center", fontSize: "1rem" },
  content: { fontSize: "1.1rem", lineHeight: 1.9, color: "#1a1a1a", whiteSpace: "pre-wrap" },
  divider: { border: "none", borderTop: "1px solid #e0e0e0", margin: "40px 0" },
  commentsTitle: { fontSize: "1.1rem", fontWeight: "bold", marginBottom: "20px" },
  replyBanner: { background: "#f7f7f7", border: "1px solid #e0e0e0", borderRadius: "4px", padding: "10px 12px", marginBottom: "12px", fontSize: "0.9rem", display: "flex", justifyContent: "space-between", alignItems: "center" },
  cancelReplyBtn: { background: "none", border: "none", cursor: "pointer", color: "#1a8917" },
  commentForm: { display: "flex", flexDirection: "column", gap: "8px", marginBottom: "32px" },
  commentInput: { padding: "12px", border: "1px solid #d0d0d0", borderRadius: "4px", fontSize: "0.95rem", fontFamily: "Georgia, serif", resize: "vertical" },
  commentBtn: { alignSelf: "flex-end", padding: "8px 20px", background: "#000", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "0.9rem" },
  commentsList: { display: "flex", flexDirection: "column", gap: "16px" },
  commentCard: { padding: "16px", background: "#f9f9f9", borderRadius: "4px" },
  commentMeta: { display: "flex", gap: "12px", marginBottom: "8px", fontSize: "0.85rem" },
  commentAuthor: { fontWeight: "bold" },
  commentDate: { color: "#6b6b6b" },
  commentContent: { margin: "0 0 10px", fontSize: "0.95rem", lineHeight: 1.6 },
  replyBtn: { background: "none", border: "none", padding: 0, cursor: "pointer", color: "#1a8917", fontSize: "0.85rem" }
};