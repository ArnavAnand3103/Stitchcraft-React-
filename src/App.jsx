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

// Admin Pages
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminBookingsPage from "./pages/admin/AdminBookingsPage";
import AdminCustomersPage from "./pages/admin/AdminCustomersPage";
import AdminFabricsPage from "./pages/admin/AdminFabricsPage";
import AdminMeasurementsPage from "./pages/admin/AdminMeasurementsPage";
import AdminNotificationsPage from "./pages/admin/AdminNotificationsPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminPaymentsPage from "./pages/admin/AdminPaymentsPage";
import AdminReportsPage from "./pages/admin/AdminReportsPage";
import AdminTrialsPage from "./pages/admin/AdminTrialsPage";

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
    return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;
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
  if (user.role === "admin") {
    return <Navigate to="/admin" replace />;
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
    return <Navigate to="/dashboard" replace />;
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

          {/* Admin Protected Routes */}
          <Route path="/admin" element={<ProtectedAdminRoute><AdminDashboardPage /></ProtectedAdminRoute>} />
          <Route path="/admin/bookings" element={<ProtectedAdminRoute><AdminBookingsPage /></ProtectedAdminRoute>} />
          <Route path="/admin/customers" element={<ProtectedAdminRoute><AdminCustomersPage /></ProtectedAdminRoute>} />
          <Route path="/admin/fabrics" element={<ProtectedAdminRoute><AdminFabricsPage /></ProtectedAdminRoute>} />
          <Route path="/admin/measurements" element={<ProtectedAdminRoute><AdminMeasurementsPage /></ProtectedAdminRoute>} />
          <Route path="/admin/notifications" element={<ProtectedAdminRoute><AdminNotificationsPage /></ProtectedAdminRoute>} />
          <Route path="/admin/orders" element={<ProtectedAdminRoute><AdminOrdersPage /></ProtectedAdminRoute>} />
          <Route path="/admin/payments" element={<ProtectedAdminRoute><AdminPaymentsPage /></ProtectedAdminRoute>} />
          <Route path="/admin/reports" element={<ProtectedAdminRoute><AdminReportsPage /></ProtectedAdminRoute>} />
          <Route path="/admin/trials" element={<ProtectedAdminRoute><AdminTrialsPage /></ProtectedAdminRoute>} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastProvider />
      </AuthProvider>
    </BrowserRouter>
  );
}
