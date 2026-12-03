import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./components/providers/AuthProvider";
import ToastProvider from "./components/common/ToastProvider";
import LoadingSpinner from "./components/common/LoadingSpinner";

// Public / Auth Pages
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";

// Customer Pages
import CustomerDashboardPage from "./pages/CustomerDashboardPage";
import MyMeasurementsPage from "./pages/MyMeasurementsPage";
import FabricsPage from "./pages/FabricsPage";
import MyFabricsPage from "./pages/MyFabricsPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import BookStitchPage from "./pages/BookStitchPage";
import MyTrialsPage from "./pages/MyTrialsPage";
import ScheduleTrialPage from "./pages/ScheduleTrialPage";
import MyOrdersPage from "./pages/MyOrdersPage";
import MyPaymentsPage from "./pages/MyPaymentsPage";
import MakePaymentPage from "./pages/MakePaymentPage";
import NotificationsPage from "./pages/NotificationsPage";
import ProfilePage from "./pages/ProfilePage";

// Admin & Tailor Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import TailorManagement from "./pages/admin/TailorManagement";
import TailorApprovals from "./pages/admin/TailorApprovals";
import TailorWorkspace from "./pages/admin/TailorWorkspace";
import UserManagement from "./pages/admin/UserManagement";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminOrders from "./pages/admin/AdminOrders";

import TailorDashboardPage from "./pages/tailor/TailorDashboardPage";
import TailorBookingsPage from "./pages/tailor/TailorBookingsPage";
import TailorCustomersPage from "./pages/tailor/TailorCustomersPage";
import TailorFabricsPage from "./pages/tailor/TailorFabricsPage";
import TailorMeasurementsPage from "./pages/tailor/TailorMeasurementsPage";
import TailorNotificationsPage from "./pages/tailor/TailorNotificationsPage";
import TailorOrdersPage from "./pages/tailor/TailorOrdersPage";
import TailorPaymentsPage from "./pages/tailor/TailorPaymentsPage";
import TailorReportsPage from "./pages/tailor/TailorReportsPage";
import TailorTrialsPage from "./pages/tailor/TailorTrialsPage";
import AdminNotificationsPage from "./pages/admin/AdminNotificationsPage";
import AdminReportsPage from "./pages/admin/AdminReportsPage";

function getHomePath(user) {
  if (!user) return "/login";
  if (user.role === "admin") return "/admin/dashboard";
  if (user.role === "tailor") return "/tailor";
  return "/dashboard";
}

// Auth Guards
function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  if (user) {
    return <Navigate to={getHomePath(user)} replace />;
  }
  return children;
}

function ProtectedCustomerRoute({ children }) {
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
  if (user.role !== "customer") {
    return <Navigate to={getHomePath(user)} replace />;
  }
  return children;
}

function ProtectedTailorRoute({ children }) {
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
  if (user.role !== "tailor") {
    return <Navigate to={getHomePath(user)} replace />;
  }
  return children;
}

function ProtectedAdminRoute({ children }) {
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
  if (user.role !== "admin") {
    return <Navigate to={getHomePath(user)} replace />;
  }
  return children;
}

function ProtectedSharedRoute({ children }) {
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
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Landing / Root */}
          <Route path="/" element={<HomePage />} />

          {/* Public Auth Routes */}
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
          <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
          <Route path="/reset-password/:token" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />

          {/* Customer Protected Routes */}
          <Route path="/dashboard" element={<ProtectedCustomerRoute><CustomerDashboardPage /></ProtectedCustomerRoute>} />
          <Route path="/my-measurements" element={<ProtectedCustomerRoute><MyMeasurementsPage /></ProtectedCustomerRoute>} />
          <Route path="/fabrics" element={<ProtectedCustomerRoute><FabricsPage /></ProtectedCustomerRoute>} />
          <Route path="/my-fabrics" element={<ProtectedCustomerRoute><MyFabricsPage /></ProtectedCustomerRoute>} />
          <Route path="/my-bookings" element={<ProtectedCustomerRoute><MyBookingsPage /></ProtectedCustomerRoute>} />
          <Route path="/book-stitch" element={<ProtectedCustomerRoute><BookStitchPage /></ProtectedCustomerRoute>} />
          <Route path="/my-trials" element={<ProtectedCustomerRoute><MyTrialsPage /></ProtectedCustomerRoute>} />
          <Route path="/schedule-trial" element={<ProtectedCustomerRoute><ScheduleTrialPage /></ProtectedCustomerRoute>} />
          <Route path="/my-orders" element={<ProtectedCustomerRoute><MyOrdersPage /></ProtectedCustomerRoute>} />
          <Route path="/my-payments" element={<ProtectedCustomerRoute><MyPaymentsPage /></ProtectedCustomerRoute>} />
          <Route path="/make-payment" element={<ProtectedCustomerRoute><MakePaymentPage /></ProtectedCustomerRoute>} />

          {/* Shared Protected Routes */}
          <Route path="/notifications" element={<ProtectedSharedRoute><NotificationsPage /></ProtectedSharedRoute>} />
          <Route path="/profile" element={<ProtectedSharedRoute><ProfilePage /></ProtectedSharedRoute>} />

          {/* Tailor Protected Routes */}
          <Route path="/tailor" element={<ProtectedTailorRoute><TailorDashboardPage /></ProtectedTailorRoute>} />
          <Route path="/tailor/bookings" element={<ProtectedTailorRoute><TailorBookingsPage /></ProtectedTailorRoute>} />
          <Route path="/tailor/customers" element={<ProtectedTailorRoute><TailorCustomersPage /></ProtectedTailorRoute>} />
          <Route path="/tailor/fabrics" element={<ProtectedTailorRoute><TailorFabricsPage /></ProtectedTailorRoute>} />
          <Route path="/tailor/measurements" element={<ProtectedTailorRoute><TailorMeasurementsPage /></ProtectedTailorRoute>} />
          <Route path="/tailor/notifications" element={<ProtectedTailorRoute><TailorNotificationsPage /></ProtectedTailorRoute>} />
          <Route path="/tailor/orders" element={<ProtectedTailorRoute><TailorOrdersPage /></ProtectedTailorRoute>} />
          <Route path="/tailor/payments" element={<ProtectedTailorRoute><TailorPaymentsPage /></ProtectedTailorRoute>} />
          <Route path="/tailor/reports" element={<ProtectedTailorRoute><TailorReportsPage /></ProtectedTailorRoute>} />
          <Route path="/tailor/trials" element={<ProtectedTailorRoute><TailorTrialsPage /></ProtectedTailorRoute>} />

          {/* Admin Protected Routes */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>} />
          <Route path="/admin/users" element={<ProtectedAdminRoute><UserManagement /></ProtectedAdminRoute>} />
          <Route path="/admin/tailors" element={<ProtectedAdminRoute><TailorManagement /></ProtectedAdminRoute>} />
          <Route path="/admin/tailors/:id/workspace" element={<ProtectedAdminRoute><TailorWorkspace /></ProtectedAdminRoute>} />
          <Route path="/admin/approvals" element={<ProtectedAdminRoute><TailorApprovals /></ProtectedAdminRoute>} />
          <Route path="/admin/bookings" element={<ProtectedAdminRoute><AdminBookings /></ProtectedAdminRoute>} />
          <Route path="/admin/orders" element={<ProtectedAdminRoute><AdminOrders /></ProtectedAdminRoute>} />
          <Route path="/admin/reports" element={<ProtectedAdminRoute><AdminReportsPage /></ProtectedAdminRoute>} />
          <Route path="/admin/profile" element={<ProtectedAdminRoute><ProfilePage /></ProtectedAdminRoute>} />
          <Route path="/admin/notifications" element={<ProtectedAdminRoute><AdminNotificationsPage /></ProtectedAdminRoute>} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastProvider />
      </AuthProvider>
    </BrowserRouter>
  );
}
