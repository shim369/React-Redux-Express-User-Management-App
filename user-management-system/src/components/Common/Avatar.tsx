import { User } from "../../types/user";
import { initials } from "../../utils/user";

const TINTS = 5;

type AvatarProps = {
  user: User;
  large?: boolean;
};

/** The color follows the user id, so a person looks the same on every screen. */
const Avatar = ({ user, large = false }: AvatarProps) => (
  <div
    aria-hidden="true"
    className={`avatar avatar-tint-${user.id % TINTS}${large ? " avatar-large" : ""}`}
  >
    {initials(user.username)}
  </div>
);

export default Avatar;
