"use client";

import { Bell } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import notificationService from "@/services/notificationService";
import { getErrorMessage } from "@/services/api";
import NotificationDropdown from "./NotificationDropdown";

export default function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  async function fetchCount() {
    try {
      const res = await notificationService.getUnreadCount();
      setUnreadCount(res.data.count || 0);
    } catch {
      // Silently ignore — bell count is non-critical
    }
  }

  useEffect(() => {
    fetchCount();
    const handleFocus = () => {
      if (document.visibilityState === "visible") fetchCount();
    };
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);
    // Refresh count every 15 seconds
    const interval = setInterval(fetchCount, 15000);
    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
      clearInterval(interval);
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleOpen() {
    setOpen((prev) => !prev);
  }

  function handleCountChange(delta) {
    setUnreadCount((prev) => Math.max(0, prev + delta));
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={handleOpen}
        aria-label="View notifications"
        className="relative rounded-full p-2 text-espresso hover:bg-ivory transition-colors"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <NotificationDropdown
          onClose={() => setOpen(false)}
          onCountChange={handleCountChange}
          onRefreshCount={fetchCount}
        />
      )}
    </div>
  );
}
