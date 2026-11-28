"use client";

import { useState, useEffect, useCallback } from "react";
import { CheckCheck, Loader2, Bell, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import notificationService from "@/services/notificationService";
import { getErrorMessage } from "@/services/api";
import NotificationCard from "./NotificationCard";

export default function NotificationList() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationService.getAll();
      setNotifications(res.data.notifications || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  async function handleMarkRead(id) {
    try {
      await notificationService.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function handleMarkAllRead() {
    if (actionLoading) return;
    setActionLoading(true);
    try {
      await notificationService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success("All notifications marked as read");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDelete(id) {
    try {
      await notificationService.deleteOne(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      toast.success("Notification deleted");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted">
            {notifications.length} notification{notifications.length !== 1 ? "s" : ""}
            {unreadCount > 0 && (
              <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-bold text-white">
                {unreadCount} unread
              </span>
            )}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchNotifications}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-muted hover:border-champagne hover:text-espresso transition-colors disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={actionLoading}
              className="flex items-center gap-1.5 rounded-lg border border-champagne bg-champagne/10 px-3 py-1.5 text-xs font-semibold text-espresso hover:bg-champagne/20 transition-colors disabled:opacity-50"
            >
              <CheckCheck size={13} className="text-champagne" />
              <span>Mark All Read</span>
            </button>
          )}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={28} className="animate-spin text-champagne" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-12 text-center shadow-soft">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-ivory">
            <Bell size={26} className="text-champagne" />
          </div>
          <p className="font-serif text-lg font-semibold text-espresso">No notifications</p>
          <p className="mt-1 text-sm text-muted">
            You are all caught up. Notifications will appear here when there is activity.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-white shadow-soft overflow-hidden">
          <div className="divide-y divide-line">
            {notifications.map((n) => (
              <NotificationCard
                key={n._id}
                notification={n}
                onMarkRead={handleMarkRead}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
