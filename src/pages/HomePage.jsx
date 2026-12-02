import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/components/providers/AuthProvider";
import LoadingSpinner from "@/components/common/LoadingSpinner";

export default function HomePage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const target =
    user.role === "admin" ? "/admin/dashboard" : user.role === "tailor" ? "/tailor" : "/dashboard";

  return <Navigate to={target} replace />;
}
