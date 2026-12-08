import { createBrowserRouter, Navigate } from "react-router";
import AppLayout from "@/components/layout/AppLayout";
import AdminPage from "@/pages/AdminPage";
import CollectionsPage from "@/pages/CollectionsPage";
import DocumentDetailPage from "@/pages/DocumentDetailPage";
import DocumentsPage from "@/pages/DocumentsPage";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import AdminRoute from "@/routes/AdminRoute";
import GuestRoute from "@/routes/GuestRoute";
import ProtectedRoute from "@/routes/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/documents" replace />,
  },
  {
    element: <GuestRoute />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: "/documents", element: <DocumentsPage /> },
          { path: "/documents/:id", element: <DocumentDetailPage /> },
          { path: "/collections", element: <CollectionsPage /> },
          {
            element: <AdminRoute />,
            children: [{ path: "/admin", element: <AdminPage /> }],
          },
        ],
      },
    ],
  },
]);
