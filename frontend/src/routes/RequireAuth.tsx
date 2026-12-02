import { Navigate, Outlet, useLocation } from "react-router";
import useAuth from "../hooks/useAuth";
import { toLoginPath } from "./paths";

function RequireAuth() {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return null;
  if (!user) {
    return (
      <Navigate to={toLoginPath(location.pathname + location.search)} replace />
    );
  }
  return <Outlet />;
}

export default RequireAuth;
