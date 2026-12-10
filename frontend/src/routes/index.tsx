import { createBrowserRouter, Navigate } from "react-router";
import AppLayout from "@/components/layout/AppLayout";
import AdminPage from "@/pages/AdminPage";
import CollectionsPage from "@/pages/CollectionsPage";
import DashboardPage from "@/pages/DashboardPage";
import DocumentDetailPage from "@/pages/DocumentDetailPage";
import DocumentsPage from "@/pages/DocumentsPage";
import LoginPage from "@/pages/LoginPage";
import NotFoundPage from "@/pages/NotFoundPage";
import NotificationsPage from "@/pages/NotificationsPage";
import RegisterPage from "@/pages/RegisterPage";
import RouteErrorPage from "@/pages/RouteErrorPage";
import VersionComparePage from "@/pages/VersionComparePage";
import AdminRoute from "@/routes/AdminRoute";
import GuestRoute from "@/routes/GuestRoute";
import ProtectedRoute from "@/routes/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/dashboard" replace />,
    errorElement: <RouteErrorPage />,
  },
  {
    element: <GuestRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: "/dashboard", element: <DashboardPage /> },
          { path: "/documents", element: <DocumentsPage /> },
          { path: "/documents/:id", element: <DocumentDetailPage /> },
          { path: "/documents/:id/compare", element: <VersionComparePage /> },
          { path: "/collections", element: <CollectionsPage /> },
          { path: "/notifications", element: <NotificationsPage /> },
          {
            element: <AdminRoute />,
            children: [{ path: "/admin", element: <AdminPage /> }],
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
    errorElement: <RouteErrorPage />,
  },
]);
