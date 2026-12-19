import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { errorMessage } from "../../api/client";
import { deleteUserById } from "../../api/userApi";
import { logout } from "../../redux/slices/authSlice";
import { User } from "../../types/user";

const DeleteUser = ({ user, isSelf }: { user: User; isSelf: boolean }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setBusy(true);
    setError("");
    try {
      await deleteUserById(user.id);
      if (isSelf) {
        dispatch(logout());
      } else {
        navigate("/");
      }
    } catch (error) {
      setError(errorMessage(error, "Could not delete the account. Please try again."));
      setBusy(false);
    }
  };

  return (
    <section aria-label="Delete account" className="card profile-delete">
      <h2>Delete user</h2>
      <p>This removes the account and its data. It can’t be undone.</p>
      {error && (
        <p role="alert" className="notice notice-error">
          {error}
        </p>
      )}
      {confirming ? (
        <>
          <button type="button" className="button button-danger" disabled={busy} onClick={handleDelete}>
            Yes, delete {user.username.split(" ")[0]}
          </button>
          <button type="button" className="button" onClick={() => setConfirming(false)}>
            Keep account
          </button>
        </>
      ) : (
        <button
          type="button"
          className="button button-danger-outline"
          onClick={() => setConfirming(true)}
        >
          Delete user…
        </button>
      )}
    </section>
  );
};

export default DeleteUser;
