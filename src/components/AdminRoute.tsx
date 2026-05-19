import { Navigate, Outlet } from "react-router-dom";
import { useAuth, Role } from "../context/AuthContext";

interface AdminRouteProps {
  allowedRoles?: Role[];
}

export default function AdminRoute({ allowedRoles = ["admin"] }: AdminRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
