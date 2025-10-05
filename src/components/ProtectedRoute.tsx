import { Navigate, Outlet, useLocation } from "react-router-dom";
import { auth } from "../lib/auth";

export default function ProtectedRoute() {
  const loc = useLocation();
  if (!auth.isAuthenticated()) {
    return <Navigate to="/login" state={{ from: loc }} replace />;
  }
  return <Outlet />;
}
