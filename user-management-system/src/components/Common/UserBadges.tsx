import { User } from "../../types/user";

type UserBadgesProps = {
  user: User;
  /** For lists, where "Active" on every row would be noise. */
  hideActive?: boolean;
};

const UserBadges = ({ user, hideActive = false }: UserBadgesProps) => (
  <>
    {user.role === "admin" && <span className="badge badge-admin">Admin</span>}
    {user.status === "suspended" && <span className="badge badge-suspended">Suspended</span>}
    {user.status === "active" && !hideActive && <span className="badge">Active</span>}
  </>
);

export default UserBadges;
