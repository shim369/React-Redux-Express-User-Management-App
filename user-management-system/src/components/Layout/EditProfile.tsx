import { SubmitEvent, useState } from "react";
import { useDispatch } from "react-redux";
import { errorMessage } from "../../api/client";
import { updateUserProfile } from "../../api/userApi";
import { updateCurrentUser } from "../../redux/slices/authSlice";
import { setProfile } from "../../redux/slices/userSlice";
import { Role, Status, User } from "../../types/user";

type EditProfileProps = {
  profile: User;
  /** When false, an admin is editing someone else and can also set the role and status. */
  isSelf: boolean;
};

const EditProfile = ({ profile, isSelf }: EditProfileProps) => {
  const dispatch = useDispatch();
  const [username, setUsername] = useState(profile.username);
  const [email, setEmail] = useState(profile.email);
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(profile.role);
  const [status, setStatus] = useState(profile.status);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const reset = (user: User) => {
    setUsername(user.username);
    setEmail(user.email);
    setPassword("");
    setRole(user.role);
    setStatus(user.status);
    setError("");
    setSaved(false);
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const user = await updateUserProfile(profile.id, {
        username,
        email,
        ...(password && { password }),
        ...(!isSelf && { role, status }),
      });
      dispatch(setProfile(user));
      if (isSelf) {
        dispatch(updateCurrentUser(user));
      }
      reset(user);
      setSaved(true);
    } catch (error) {
      setError(errorMessage(error, "Could not save the changes. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="Edit profile" className="card profile-edit">
      <h2>Edit profile</h2>
      <form onSubmit={handleSubmit}>
        <label className="field">
          Name
          <input
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>
        <label className="field">
          Email
          <input
            type="email"
            autoComplete="email"
            required
            maxLength={100}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="field field-wide">
          New password
          <input
            type="password"
            placeholder="Leave blank to keep the current one"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {!isSelf && (
          <>
            <label className="field">
              Role
              <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <label className="field">
              Status
              <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </label>
          </>
        )}
        {error && (
          <p role="alert" className="notice notice-error field-wide">
            {error}
          </p>
        )}
        {saved && (
          <p role="status" className="notice notice-success field-wide">
            Changes saved.
          </p>
        )}
        <div className="form-actions field-wide">
          <button type="button" className="button" onClick={() => reset(profile)}>
            Cancel
          </button>
          <button type="submit" className="button button-primary" disabled={busy}>
            Save changes
          </button>
        </div>
      </form>
    </section>
  );
};

export default EditProfile;
