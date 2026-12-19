import { SubmitEvent, useState } from "react";
import { useDispatch } from "react-redux";
import { errorMessage } from "../../api/client";
import { updateUserProfile } from "../../api/userApi";
import { updateCurrentUser } from "../../redux/slices/authSlice";
import { setProfile } from "../../redux/slices/userSlice";
import { User } from "../../types/user";

const EditProfile = ({ profile }: { profile: User }) => {
  const dispatch = useDispatch();
  const [username, setUsername] = useState(profile.username);
  const [email, setEmail] = useState(profile.email);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const reset = (user: User) => {
    setUsername(user.username);
    setEmail(user.email);
    setPassword("");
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
      });
      dispatch(setProfile(user));
      dispatch(updateCurrentUser(user));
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
