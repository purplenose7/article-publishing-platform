import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div style={{ padding: "40px", fontFamily: "Georgia, serif" }}>
      <h1>Welcome, {user?.username}! ✍️</h1>
      <p>You are logged in successfully.</p>
      <button onClick={handleLogout} style={{
        padding: "10px 20px", background: "#000", color: "#fff",
        border: "none", borderRadius: "4px", cursor: "pointer"
      }}>
        Logout
      </button>
    </div>
  );
}