"use client";

import { useState, useEffect } from "react";
import { Menu, Scissors } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import Sidebar, { NAV_ITEMS, ADMIN_NAV_ITEMS } from "./Sidebar";
import ModuleView from "../dashboard/ModuleView";
import { useAuth } from "../providers/AuthProvider";
import NotificationBell from "../notifications/NotificationBell";

export default function DashboardLayout({ children, defaultTab = "dashboard" }) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/admin/dashboard" || pathname === "/admin") {
      setActiveTab("dashboard");
    } else if (pathname === "/admin/users") {
      setActiveTab("users");
    } else if (pathname === "/admin/tailors" || pathname.startsWith("/admin/tailors/")) {
      setActiveTab("tailors");
    } else if (pathname === "/admin/approvals") {
      setActiveTab("approvals");
    } else if (pathname === "/admin/bookings") {
      setActiveTab("bookings");
    } else if (pathname === "/admin/orders") {
      setActiveTab("orders");
    } else if (pathname === "/admin/reports" || pathname === "/tailor/reports") {
      setActiveTab("analytics");
    } else if (pathname === "/admin/profile" || pathname === "/profile") {
      setActiveTab("settings");
    } else if (pathname === "/tailor/customers") {
      setActiveTab("customers");
    } else if (
      pathname === "/tailor/measurements" ||
      pathname === "/my-measurements"
    ) {
      setActiveTab("measurements");
    } else if (
      pathname === "/tailor/fabrics" ||
      pathname === "/fabrics" ||
      pathname === "/my-fabrics"
    ) {
      setActiveTab("fabrics");
    } else if (
      pathname === "/tailor/bookings" ||
      pathname === "/my-bookings" ||
      pathname === "/book-stitch"
    ) {
      setActiveTab("bookings");
    } else if (
      pathname === "/tailor/trials" ||
      pathname === "/my-trials" ||
      pathname === "/schedule-trial"
    ) {
      setActiveTab("trials");
    } else if (
      pathname === "/tailor/orders" ||
      pathname === "/my-orders"
    ) {
      setActiveTab("orders");
    } else if (
      pathname === "/tailor/payments" ||
      pathname === "/my-payments" ||
      pathname === "/make-payment"
    ) {
      setActiveTab("payments");
    } else if (
      pathname === "/notifications" ||
      pathname === "/tailor/notifications" ||
      pathname === "/admin/notifications"
    ) {
      setActiveTab("notifications");
    } else if (defaultTab) {
      setActiveTab(defaultTab);
    }
  }, [pathname, defaultTab]);

  const handleTabSelect = (tabId) => {
    const isTailor = user?.role === "tailor";
    const isAdmin = user?.role === "admin";

    if (isAdmin) {
      setActiveTab(tabId);
      if (tabId === "dashboard") router.push("/admin/dashboard");
      else if (tabId === "users") router.push("/admin/users");
      else if (tabId === "tailors") router.push("/admin/tailors");
      else if (tabId === "approvals") router.push("/admin/approvals");
      else if (tabId === "bookings") router.push("/admin/bookings");
      else if (tabId === "orders") router.push("/admin/orders");
      else if (tabId === "analytics") router.push("/admin/reports");
      else if (tabId === "settings") router.push("/admin/profile");
      else if (tabId === "notifications") router.push("/admin/notifications");
      return;
    }

    if (tabId === "customers") {
      setActiveTab(tabId);
      if (isTailor) router.push("/tailor/customers");
    } else if (tabId === "measurements") {
      setActiveTab(tabId);
      router.push(isTailor ? "/tailor/measurements" : "/my-measurements");
    } else if (tabId === "fabrics") {
      setActiveTab(tabId);
      router.push(isTailor ? "/tailor/fabrics" : "/fabrics");
    } else if (tabId === "bookings") {
      setActiveTab(tabId);
      router.push(isTailor ? "/tailor/bookings" : "/my-bookings");
    } else if (tabId === "trials") {
      setActiveTab(tabId);
      router.push(isTailor ? "/tailor/trials" : "/my-trials");
    } else if (tabId === "orders") {
      setActiveTab(tabId);
      router.push(isTailor ? "/tailor/orders" : "/my-orders");
    } else if (tabId === "payments") {
      setActiveTab(tabId);
      router.push(isTailor ? "/tailor/payments" : "/my-payments");
    } else if (tabId === "analytics") {
      setActiveTab(tabId);
      if (isTailor) router.push("/tailor/reports");
    } else if (tabId === "settings") {
      setActiveTab(tabId);
      router.push("/profile");
    } else if (tabId === "notifications") {
      setActiveTab(tabId);
      router.push(isTailor ? "/tailor/notifications" : "/notifications");
    } else if (tabId === "dashboard") {
      setActiveTab(tabId);
      router.push(isTailor ? "/tailor" : "/dashboard");
    } else {
      setActiveTab(tabId);
    }
  };

  const isDedicatedPage =
    pathname === "/admin/dashboard" ||
    pathname === "/admin/users" ||
    pathname === "/admin/tailors" ||
    pathname.startsWith("/admin/tailors/") ||
    pathname === "/admin/approvals" ||
    pathname === "/admin/bookings" ||
    pathname === "/admin/orders" ||
    pathname === "/admin/reports" ||
    pathname === "/admin/profile" ||
    pathname === "/admin/notifications" ||
    pathname === "/tailor/customers" ||
    pathname === "/tailor/measurements" ||
    pathname === "/my-measurements" ||
    pathname === "/tailor/fabrics" ||
    pathname === "/fabrics" ||
    pathname === "/my-fabrics" ||
    pathname === "/tailor/bookings" ||
    pathname === "/my-bookings" ||
    pathname === "/book-stitch" ||
    pathname === "/tailor/trials" ||
    pathname === "/my-trials" ||
    pathname === "/schedule-trial" ||
    pathname === "/tailor/orders" ||
    pathname === "/my-orders" ||
    pathname === "/tailor/payments" ||
    pathname === "/my-payments" ||
    pathname === "/make-payment" ||
    pathname === "/notifications" ||
    pathname === "/tailor/notifications" ||
    pathname === "/tailor/reports" ||
    pathname === "/profile";

  // Returns true when the active tab's expected URL(s) match the current pathname.
  // This guards against the URL being a stale dedicated page from a previous tab.
  function tabMatchesPathname(tab, path) {
    switch (tab) {
      case "dashboard":
        return path === "/admin/dashboard" || path === "/admin" || path === "/tailor" || path === "/dashboard";
      case "users":
        return path === "/admin/users";
      case "tailors":
        return path === "/admin/tailors" || path.startsWith("/admin/tailors/");
      case "approvals":
        return path === "/admin/approvals";
      case "customers":
        return path === "/tailor/customers";
      case "measurements":
        return path === "/tailor/measurements" || path === "/my-measurements";
      case "fabrics":
        return path === "/tailor/fabrics" || path === "/fabrics" || path === "/my-fabrics";
      case "bookings":
        return path === "/admin/bookings" || path === "/tailor/bookings" || path === "/my-bookings" || path === "/book-stitch";
      case "trials":
        return path === "/tailor/trials" || path === "/my-trials" || path === "/schedule-trial";
      case "orders":
        return path === "/admin/orders" || path === "/tailor/orders" || path === "/my-orders";
      case "payments":
        return path === "/tailor/payments" || path === "/my-payments" || path === "/make-payment";
      case "analytics":
        return path === "/admin/reports" || path === "/tailor/reports";
      case "settings":
        return path === "/admin/profile" || path === "/profile";
      case "notifications":
        return (
          path === "/notifications" ||
          path === "/tailor/notifications" ||
          path === "/admin/notifications"
        );
      default:
        return false;
    }
  }

  const navList = user?.role === "admin" ? ADMIN_NAV_ITEMS : NAV_ITEMS;
  const currentNav = navList.find((item) => item.id === activeTab);
  const headerTitle = currentNav ? currentNav.label : "Dashboard";

  return (
    <div className="flex min-h-screen bg-[#F8F6F2]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleTabSelect}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-white/95 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation sidebar"
              className="rounded-lg p-2 text-espresso hover:bg-ivory md:hidden"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2">
              <span className="hidden font-serif text-lg font-bold text-espresso sm:inline">
                {headerTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-champagne/40 bg-champagne/10 px-3 py-1 text-xs font-medium text-espresso sm:inline-flex">
              <Scissors size={13} className="text-champagne" />
              <span>Bespoke Atelier</span>
            </div>

            <NotificationBell />

            {user && (
              <button
                type="button"
                onClick={() => handleTabSelect("settings")}
                className="flex items-center gap-2 rounded-full border border-line p-1 hover:border-champagne transition-colors"
              >
                <div className="grid h-8 w-8 place-items-center rounded-full bg-blue-600 text-xs font-semibold text-white">
                  {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          {/* Only show children when the URL and active tab are in sync.
              If a user clicks a tab that has no dedicated page (analytics for
              non-admin, customers for non-admin, settings), the URL won't
              change, so we must NOT render children — show ModuleView instead. */}
          {(activeTab === "dashboard" || isDedicatedPage) && tabMatchesPathname(activeTab, pathname) ? (
            children
          ) : (
            <ModuleView tab={activeTab} user={user} />
          )}
        </main>
      </div>
    </div>
  );
}
