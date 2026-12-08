import { Navigate, Outlet } from "react-router";
import { useAuthStore } from "@/store/authStore";

export default function AdminRoute() {
  const user = useAuthStore((state) => state.user);
  if (user?.role !== "ADMIN") {
    return <Navigate to="/documents" replace />;
  }
  return <Outlet />;
}
