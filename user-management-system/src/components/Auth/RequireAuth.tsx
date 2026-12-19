import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router";
import { RootState } from "../../redux/store";

const RequireAuth = () => {
  const status = useSelector((state: RootState) => state.auth.status);
  const location = useLocation();

  if (status === "checking") {
    return (
      <p className="page-loading" role="status">
        Loading…
      </p>
    );
  }
  if (status === "guest") {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
};

export default RequireAuth;
