import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import FeedPage from "./pages/FeedPage";
import ArticlePage from "./pages/ArticlePage";
import ProfilePage from "./pages/ProfilePage";
import PublishPage from "./pages/PublishPage";
import ReadingListPage from "./pages/ReadingListPage";
import ReadingHistoryPage from "./pages/ReadingHistoryPage";
import SettingsPage from "./pages/SettingsPage";

function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/" element={<PrivateRoute><FeedPage /></PrivateRoute>} />
        <Route path="/article/:id" element={<PrivateRoute><ArticlePage /></PrivateRoute>} />
        <Route path="/profile/:id" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
        <Route path="/publish" element={<PrivateRoute><PublishPage /></PrivateRoute>} />
        <Route path="/reading-list" element={<PrivateRoute><ReadingListPage /></PrivateRoute>} />
        <Route path="/history" element={<PrivateRoute><ReadingHistoryPage /></PrivateRoute>} />
        <Route path="/settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}