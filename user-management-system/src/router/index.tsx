import { Navigate, Route, Routes } from "react-router";
import AuthPage from "../components/Auth/AuthPage";
import RequireAuth from "../components/Auth/RequireAuth";
import Profile from "../components/Layout/Profile";
import Settings from "../components/Layout/Settings";
import Shell from "../components/Layout/Shell";
import UserList from "../components/Layout/UserList";

const MyRouter = () => {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage key="login" mode="login" />} />
      <Route path="/register" element={<AuthPage key="register" mode="register" />} />
      <Route element={<RequireAuth />}>
        <Route element={<Shell />}>
          <Route path="/" element={<UserList />} />
          <Route path="/profile/:userId?" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>
      {/* Also covers the former /dashboard and /logout. */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default MyRouter;
