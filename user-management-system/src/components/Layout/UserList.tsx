import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import { errorMessage } from "../../api/client";
import { fetchUsers } from "../../api/userApi";
import { setUsers } from "../../redux/slices/userSlice";
import { RootState } from "../../redux/store";
import { joinedDate, matchesSearch, timeLeft } from "../../utils/user";
import Avatar from "../Common/Avatar";
import Icon from "../Common/Icon";
import UserBadges from "../Common/UserBadges";

const UserList = () => {
  const dispatch = useDispatch();
  const users = useSelector((state: RootState) => state.user.users);
  const { user: currentUser, expiresAt } = useSelector((state: RootState) => state.auth);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchUsers()
      .then((data) => active && dispatch(setUsers(data)))
      .catch((error) => active && setError(errorMessage(error, "Could not load the users.")))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [dispatch]);

  const shown = users.filter((user) => matchesSearch(user, search));
  const emptyText = loading ? "Loading…" : search ? "No users match your search." : "No users yet.";

  return (
    <div className="page page-users">
      <header className="page-header">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Users</h1>
        </div>
        <div className="page-actions">
          <label className="search">
            <Icon name="search" size={16} />
            <input
              type="search"
              aria-label="Search by name or email"
              placeholder="Search by name or email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <Link to="/register" className="button button-primary">
            <Icon name="plus" size={16} strokeWidth={2.5} />
            Add user
          </Link>
        </div>
      </header>

      <section aria-label="Summary" className="summary">
        <div className="summary-card">
          <p className="summary-label">Registered users</p>
          <p className="summary-count">{loading && users.length === 0 ? "–" : users.length}</p>
        </div>
        <div className="summary-card">
          <p className="summary-label">Signed in as</p>
          <p className="summary-name">{currentUser?.username}</p>
          {expiresAt && (
            <p className="summary-label">Session (JWT) expires in {timeLeft(expiresAt)}</p>
          )}
        </div>
        <div className="summary-card summary-card-accent">
          <p className="summary-label">Security</p>
          <p className="summary-security">Passwords hashed with bcrypt</p>
        </div>
      </section>

      {error && (
        <p role="alert" className="notice notice-error">
          {error}
        </p>
      )}

      {!error && (
        <section aria-label="User list" className="table-card">
          <table>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Joined</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="table-user">
                      <Avatar user={user} />
                      <span>{user.username}</span>
                      <UserBadges user={user} hideActive />
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>{joinedDate(user)}</td>
                  <td>
                    <Link
                      to={`/profile/${user.id}`}
                      className="button button-small"
                      aria-label={`View ${user.username}`}
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={4} className="table-empty">
                    {emptyText}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
};

export default UserList;
