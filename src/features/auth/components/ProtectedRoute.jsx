import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import Loader from "../../../components/ui/Loader";

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, isLoading, isAdmin, deactivated } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <Loader />;
  }

  if (deactivated) {
    return <Navigate to="/account-suspended" replace />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!user.emailVerified) {
    sessionStorage.setItem("otp-email", user.email);
    return (
      <Navigate
        to="/verify-email"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
