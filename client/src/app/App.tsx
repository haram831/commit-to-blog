import { Navigate, Route, Routes } from "react-router-dom";
import { LoginPage } from "../pages/login";
import { MyBlogPage } from "../pages/myBlog";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/my-blog" element={<MyBlogPage />} />
      <Route path="/myblog" element={<Navigate to="/my-blog" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
