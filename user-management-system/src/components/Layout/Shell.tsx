import { useState } from "react";
import { useDispatch } from "react-redux";
import { NavLink, Outlet } from "react-router";
import { logoutUser } from "../../api/authApi";
import { logout } from "../../redux/slices/authSlice";
import Brand from "../Common/Brand";
import Icon from "../Common/Icon";

const Shell = () => {
  const dispatch = useDispatch();
  const [logoutFailed, setLogoutFailed] = useState(false);

  const handleLogout = async () => {
    setLogoutFailed(false);
    try {
      await logoutUser();
      dispatch(logout());
    } catch {
      // The cookie is still there, so showing the login page would be misleading.
      setLogoutFailed(true);
    }
  };

  return (
    <div className="shell">
      <nav aria-label="Main" className="sidebar">
        <Brand />
        <div className="sidebar-links">
          <NavLink to="/" end className="sidebar-link">
            <Icon name="users" />
            Users
          </NavLink>
          <NavLink to="/profile" className="sidebar-link">
            <Icon name="profile" />
            Profile
          </NavLink>
          <NavLink to="/settings" className="sidebar-link">
            <Icon name="settings" />
            Settings
          </NavLink>
        </div>
        <div className="sidebar-end">
          {logoutFailed && <p role="alert">Could not log out. Please try again.</p>}
          <button type="button" className="sidebar-link" onClick={handleLogout}>
            <Icon name="logout" />
            Log out
          </button>
        </div>
      </nav>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
};

export default Shell;
