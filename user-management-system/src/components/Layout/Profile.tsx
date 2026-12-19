import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router";
import { errorMessage } from "../../api/client";
import { fetchUserById } from "../../api/userApi";
import { setProfile } from "../../redux/slices/userSlice";
import { RootState } from "../../redux/store";
import { joinedDate } from "../../utils/user";
import Avatar from "../Common/Avatar";
import Icon from "../Common/Icon";
import DeleteUser from "./DeleteUser";
import EditProfile from "./EditProfile";

const Profile = () => {
  const dispatch = useDispatch();
  const currentUserId = useSelector((state: RootState) => state.auth.user?.id);
  const profile = useSelector((state: RootState) => state.user.profile);
  // Without an id in the URL, this is the signed-in user's own profile.
  const userId = useParams<{ userId: string }>().userId ?? String(currentUserId);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setError("");
    dispatch(setProfile(null));
    fetchUserById(userId)
      .then((user) => active && dispatch(setProfile(user)))
      .catch((error) => active && setError(errorMessage(error, "Could not load this profile.")));
    return () => {
      active = false;
    };
  }, [dispatch, userId]);

  const isSelf = profile?.id === currentUserId;

  return (
    <div className="page">
      <Link to="/" className="back-link">
        <Icon name="back" size={16} />
        Back to users
      </Link>

      {error && (
        <p role="alert" className="notice notice-error">
          {error}
        </p>
      )}
      {!profile && !error && <p role="status">Loading…</p>}

      {profile && (
        <>
          <section aria-label="Profile header" className="card profile-header">
            <Avatar user={profile} large />
            <div className="profile-title">
              <h1>{profile.username}</h1>
              <p>
                {profile.email} · Joined {joinedDate(profile)}
              </p>
            </div>
            {isSelf && <span className="badge">You</span>}
          </section>

          {isSelf && (
            <div className="profile-columns">
              <EditProfile key={profile.id} profile={profile} />
              <DeleteUser user={profile} />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Profile;
