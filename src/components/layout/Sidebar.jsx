"use client";

import {
  LayoutGrid,
  Users,
  Ruler,
  Layers,
  CalendarCheck,
  CalendarClock,
  PackageCheck,
  CreditCard,
  Bell,
  BarChart3,
  Settings,
  Scissors,
  UserCheck,
  ChevronDown,
  LogOut,
  X,
} from "lucide-react";
import Logo from "../common/Logo";
import { useAuth } from "../providers/AuthProvider";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { getErrorMessage } from "@/services/api";
import notificationService from "@/services/notificationService";

export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid, hasChevron: false },
  { id: "customers", label: "Customer Management", icon: Users, hasChevron: true },
  { id: "measurements", label: "Body Measurements", icon: Ruler, hasChevron: true },
  { id: "fabrics", label: "Fabric Selection", icon: Layers, hasChevron: true },
  { id: "bookings", label: "Stitch Booking", icon: CalendarCheck, hasChevron: true },
  { id: "trials", label: "Trial Scheduling", icon: CalendarClock, hasChevron: true },
  { id: "orders", label: "Order Tracker", icon: PackageCheck, hasChevron: true },
  { id: "payments", label: "Payment Management", icon: CreditCard, hasChevron: true },
  { id: "notifications", label: "Notifications", icon: Bell, hasChevron: false },
  { id: "analytics", label: "Reports & Analytics", icon: BarChart3, hasChevron: true },
  { id: "settings", label: "Profile & Settings", icon: Settings, hasChevron: true },
];

export const ADMIN_NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid, hasChevron: false },
  { id: "users", label: "User Management", icon: Users, hasChevron: true },
  { id: "tailors", label: "Tailor Management", icon: Scissors, hasChevron: true },
  { id: "approvals", label: "Tailor Approvals", icon: UserCheck, hasChevron: true },
  { id: "bookings", label: "All Bookings", icon: CalendarCheck, hasChevron: true },
  { id: "orders", label: "All Orders", icon: PackageCheck, hasChevron: true },
  { id: "analytics", label: "Reports & Analytics", icon: BarChart3, hasChevron: true },
  { id: "settings", label: "Profile & Settings", icon: Settings, hasChevron: true },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  isOpen = false,
  onClose = () => {},
}) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    async function fetchCount() {
      try {
        const res = await notificationService.getUnreadCount();
        setUnreadCount(res.data.count || 0);
      } catch {
        // non-critical
      }
    }
    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSignOut = async () => {
    try {
      await logout();
      toast.success("You have been signed out");
      router.push("/login");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#111827] text-slate-200">
      <div>
        <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
          <Logo light={true} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="space-y-1.5 px-3 py-4">
          {(user?.role === "admin" ? ADMIN_NAV_ITEMS : NAV_ITEMS).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onClose();
                }}
                className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition-all duration-150 ${
                  isActive
                    ? "bg-blue-600 font-semibold text-white shadow-md shadow-blue-600/30"
                    : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    size={19}
                    className={`shrink-0 transition-colors ${
                      isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.hasChevron && (
                  <ChevronDown
                    size={16}
                    className={`shrink-0 transition-colors ${
                      isActive ? "text-white/80" : "text-slate-500 group-hover:text-slate-400"
                    }`}
                  />
                )}

                {item.id === "notifications" && unreadCount > 0 && !isActive && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600/80 px-1.5 text-xs font-semibold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-800/80 p-3">
        {user && (
          <div className="mb-2 flex items-center gap-3 rounded-xl bg-slate-900/60 p-2.5">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-600/20 text-sm font-semibold text-blue-400">
              {user.name ? user.name.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-white">{user.name}</p>
              <p className="truncate text-[11px] text-slate-400 capitalize">{user.role}</p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden h-screen w-64 shrink-0 flex-col border-r border-slate-800 md:flex sticky top-0 overflow-y-auto">
        {navContent}
      </aside>

      {isOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={onClose}
          />
          <div className="relative flex h-full w-72 max-w-[80vw] flex-col shadow-2xl z-10">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
