"use client";

import { useState, useEffect } from "react";
import { Menu, Scissors } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import Sidebar, { NAV_ITEMS } from "./Sidebar";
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
    if (pathname === "/admin/customers") {
      setActiveTab("customers");
    } else if (
      pathname === "/admin/measurements" ||
      pathname === "/my-measurements"
    ) {
      setActiveTab("measurements");
    } else if (
      pathname === "/admin/fabrics" ||
      pathname === "/fabrics" ||
      pathname === "/my-fabrics"
    ) {
      setActiveTab("fabrics");
    } else if (
      pathname === "/admin/bookings" ||
      pathname === "/my-bookings" ||
      pathname === "/book-stitch"
    ) {
      setActiveTab("bookings");
    } else if (
      pathname === "/admin/trials" ||
      pathname === "/my-trials" ||
      pathname === "/schedule-trial"
    ) {
      setActiveTab("trials");
    } else if (
      pathname === "/admin/orders" ||
      pathname === "/my-orders"
    ) {
      setActiveTab("orders");
    } else if (
      pathname === "/admin/payments" ||
      pathname === "/my-payments" ||
      pathname === "/make-payment"
    ) {
      setActiveTab("payments");
    } else if (pathname === "/admin/reports") {
      setActiveTab("analytics");
    } else if (pathname === "/profile") {
      setActiveTab("settings");
    } else if (
      pathname === "/notifications" ||
      pathname === "/admin/notifications"
    ) {
      setActiveTab("notifications");
    } else if (defaultTab) {
      setActiveTab(defaultTab);
    }
  }, [pathname, defaultTab]);

  const handleTabSelect = (tabId) => {
    // Tabs that show a ModuleView card in-place (no navigation) for non-admin users
    // must still setActiveTab so the sidebar highlights and the card renders.
    // Tabs that always navigate must setActiveTab after deciding the destination.

    if (tabId === "customers") {
      setActiveTab(tabId);
      if (user?.role === "admin") router.push("/admin/customers");
      // customers: non-admin sees ModuleView "access denied" card — no navigation needed
    } else if (tabId === "measurements") {
      setActiveTab(tabId);
      router.push(user?.role === "admin" ? "/admin/measurements" : "/my-measurements");
    } else if (tabId === "fabrics") {
      setActiveTab(tabId);
      router.push(user?.role === "admin" ? "/admin/fabrics" : "/fabrics");
    } else if (tabId === "bookings") {
      setActiveTab(tabId);
      router.push(user?.role === "admin" ? "/admin/bookings" : "/my-bookings");
    } else if (tabId === "trials") {
      setActiveTab(tabId);
      router.push(user?.role === "admin" ? "/admin/trials" : "/my-trials");
    } else if (tabId === "orders") {
      setActiveTab(tabId);
      router.push(user?.role === "admin" ? "/admin/orders" : "/my-orders");
    } else if (tabId === "payments") {
      setActiveTab(tabId);
      router.push(user?.role === "admin" ? "/admin/payments" : "/my-payments");
    } else if (tabId === "analytics") {
      setActiveTab(tabId);
      if (user?.role === "admin") router.push("/admin/reports");
      // non-admin: ModuleView renders "access denied" card — no navigation needed
    } else if (tabId === "settings") {
      setActiveTab(tabId);
      router.push("/profile");
    } else if (tabId === "notifications") {
      setActiveTab(tabId);
      router.push(user?.role === "admin" ? "/admin/notifications" : "/notifications");
    } else if (tabId === "dashboard") {
      setActiveTab(tabId);
      router.push(user?.role === "admin" ? "/admin" : "/dashboard");
    } else {
      // settings, analytics (non-admin), etc. — just show ModuleView in place
      setActiveTab(tabId);
    }
  };

  const isDedicatedAdminPage =
    pathname === "/admin/customers" ||
    pathname === "/admin/measurements" ||
    pathname === "/my-measurements" ||
    pathname === "/admin/fabrics" ||
    pathname === "/fabrics" ||
    pathname === "/my-fabrics" ||
    pathname === "/admin/bookings" ||
    pathname === "/my-bookings" ||
    pathname === "/book-stitch" ||
    pathname === "/admin/trials" ||
    pathname === "/my-trials" ||
    pathname === "/schedule-trial" ||
    pathname === "/admin/orders" ||
    pathname === "/my-orders" ||
    pathname === "/admin/payments" ||
    pathname === "/my-payments" ||
    pathname === "/make-payment" ||
    pathname === "/notifications" ||
    pathname === "/admin/notifications" ||
    pathname === "/admin/reports" ||
    pathname === "/profile";

  // Returns true when the active tab's expected URL(s) match the current pathname.
  // This guards against the URL being a stale dedicated page from a previous tab.
  function tabMatchesPathname(tab, path) {
    switch (tab) {
      case "dashboard":
        return path === "/admin" || path === "/dashboard";
      case "customers":
        return path === "/admin/customers";
      case "measurements":
        return path === "/admin/measurements" || path === "/my-measurements";
      case "fabrics":
        return path === "/admin/fabrics" || path === "/fabrics" || path === "/my-fabrics";
      case "bookings":
        return path === "/admin/bookings" || path === "/my-bookings" || path === "/book-stitch";
      case "trials":
        return path === "/admin/trials" || path === "/my-trials" || path === "/schedule-trial";
      case "orders":
        return path === "/admin/orders" || path === "/my-orders";
      case "payments":
        return path === "/admin/payments" || path === "/my-payments" || path === "/make-payment";
      case "analytics":
        return path === "/admin/reports";
      case "settings":
        return path === "/profile";
      case "notifications":
        return path === "/notifications" || path === "/admin/notifications";
      default:
        return false;
    }
  }

  const currentNav = NAV_ITEMS.find((item) => item.id === activeTab);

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
                {currentNav ? currentNav.label : "Dashboard"}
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
          {(activeTab === "dashboard" || isDedicatedAdminPage) && tabMatchesPathname(activeTab, pathname) ? (
            children
          ) : (
            <ModuleView tab={activeTab} user={user} />
          )}
        </main>
      </div>
    </div>
  );
}
