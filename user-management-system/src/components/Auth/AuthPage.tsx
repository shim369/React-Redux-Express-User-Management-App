import { SubmitEvent, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { loginUser, registerUser } from "../../api/authApi";
import { errorMessage } from "../../api/client";
import { login } from "../../redux/slices/authSlice";
import { RootState } from "../../redux/store";
import Brand from "../Common/Brand";
import Icon from "../Common/Icon";

type AuthPageProps = {
  mode: "login" | "register";
};

const TEXT = {
  login: { heading: "Welcome back", sub: "Log in to see and manage users.", cta: "Log in" },
  register: {
    heading: "Create your account",
    sub: "It takes less than a minute.",
    cta: "Create account",
  },
  // Someone who is signed in comes here from "Add user".
  add: { heading: "Add a user", sub: "They can log in with this email and password.", cta: "Add user" },
};

const AuthPage = ({ mode }: AuthPageProps) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const signedIn = useSelector((state: RootState) => state.auth.status === "authenticated");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (signedIn && mode === "login") {
    return <Navigate to={location.state?.from ?? "/"} replace />;
  }

  const isRegister = mode === "register";
  const text = TEXT[isRegister && signedIn ? "add" : mode];

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isRegister) {
        await registerUser(username, email, password);
      }
      if (!signedIn) {
        dispatch(login(await loginUser(email, password)));
      }
      if (isRegister) {
        navigate("/");
      }
    } catch (error) {
      setError(errorMessage(error, "Could not reach the server. Please try again."));
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <section aria-label="About" className="auth-about">
        <Brand large />
        <div aria-hidden="true" className="auth-cards">
          {[1, 2, 3].map((card) => (
            <div key={card} className={`auth-card auth-card-${card}`}>
              <div className="auth-card-face" />
              <div className="auth-card-lines">
                <div />
                <div />
              </div>
            </div>
          ))}
        </div>
        <div>
          <h2>
            Every member,
            <br />
            one clear list.
          </h2>
          <p>Register, sign in with a secure token, and keep every profile up to date.</p>
        </div>
      </section>

      <main className="auth-main">
        <div className="auth-panel">
          {signedIn ? (
            <Link to="/" className="back-link">
              <Icon name="back" size={16} />
              Back to users
            </Link>
          ) : (
            <nav aria-label="Account" className="auth-tabs">
              <Link to="/login" state={location.state} aria-current={isRegister ? undefined : "page"}>
                Log in
              </Link>
              <Link to="/register" state={location.state} aria-current={isRegister ? "page" : undefined}>
                Register
              </Link>
            </nav>
          )}
          <div>
            <h1>{text.heading}</h1>
            <p className="auth-sub">{text.sub}</p>
          </div>
          <form onSubmit={handleSubmit}>
            {isRegister && (
              <label className="field">
                Name
                <input
                  type="text"
                  placeholder={signedIn ? "Their name" : "Your name"}
                  autoComplete={signedIn ? "off" : "name"}
                  required
                  maxLength={100}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </label>
            )}
            <label className="field">
              Email
              <input
                type="email"
                placeholder="you@example.com"
                autoComplete={signedIn ? "off" : "email"}
                required
                maxLength={100}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="field">
              Password
              <input
                type="password"
                placeholder="At least 8 characters"
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                minLength={isRegister ? 8 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error && (
              <p role="alert" className="notice notice-error">
                {error}
              </p>
            )}
            <button type="submit" className="button button-primary auth-submit" disabled={busy}>
              {text.cta}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default AuthPage;
