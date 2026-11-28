"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Bell, ArrowRight, CheckCheck, Loader2 } from "lucide-react";
import notificationService from "@/services/notificationService";
import { getErrorMessage } from "@/services/api";
import NotificationCard from "./NotificationCard";

export default function NotificationDropdown({ onClose, onCountChange, onRefreshCount }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await notificationService.getAll();
        // Show only the latest 5 in the dropdown
        setNotifications((res.data.notifications || []).slice(0, 5));
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleMarkRead(id) {
    try {
      await notificationService.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      onCountChange(-1);
    } catch {
      // ignore
    }
  }

  async function handleMarkAllRead() {
    try {
      await notificationService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      if (onRefreshCount) onRefreshCount();
    } catch {
      // ignore
    }
  }

  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-2xl border border-line bg-white shadow-soft sm:w-96">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <Bell size={15} className="text-champagne" />
          <span className="text-sm font-semibold text-espresso">Notifications</span>
          {unread > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-bold text-white">
              {unread}
            </span>
          )}
        </div>
        {unread > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="flex items-center gap-1 text-xs text-muted hover:text-espresso transition-colors"
            title="Mark all as read"
          >
            <CheckCheck size={13} />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {/* Body */}
      <div className="max-h-72 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 size={20} className="animate-spin text-champagne" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted">
            No notifications yet
          </div>
        ) : (
          <div className="divide-y divide-line">
            {notifications.map((n) => (
              <NotificationCard
                key={n._id}
                notification={n}
                compact
                onMarkRead={handleMarkRead}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-line p-3">
        <Link
          href="/notifications"
          onClick={onClose}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-ivory py-2.5 text-xs font-semibold text-espresso hover:bg-line transition-colors"
        >
          <span>View All Notifications</span>
          <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
}
