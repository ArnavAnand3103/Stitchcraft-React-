"use client";

import { CalendarCheck, CalendarClock, PackageCheck, CreditCard, Bell, Trash2 } from "lucide-react";

function typeIcon(type) {
  switch (type) {
    case "Booking":  return <CalendarCheck size={15} className="text-blue-500" />;
    case "Trial":    return <CalendarClock  size={15} className="text-purple-500" />;
    case "Order":    return <PackageCheck   size={15} className="text-green-600" />;
    case "Payment":  return <CreditCard     size={15} className="text-champagne" />;
    default:         return <Bell           size={15} className="text-muted" />;
  }
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function NotificationCard({
  notification,
  onMarkRead,
  onDelete,
  compact = false,
}) {
  const { _id, title, message, type, isRead, createdAt } = notification;

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 transition-colors ${
        !isRead ? "bg-blue-50/50" : "bg-white"
      } hover:bg-ivory`}
    >
      {/* Icon */}
      <div
        className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border ${
          !isRead ? "border-blue-100 bg-blue-50" : "border-line bg-ivory"
        }`}
      >
        {typeIcon(type)}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p
            className={`text-sm leading-snug ${
              !isRead ? "font-semibold text-espresso" : "font-medium text-espresso/80"
            }`}
          >
            {title}
          </p>
          {!isRead && onMarkRead && (
            <button
              type="button"
              onClick={() => onMarkRead(_id)}
              title="Mark as read"
              className="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-medium text-blue-600 hover:bg-blue-50 transition-colors"
            >
              Mark read
            </button>
          )}
        </div>

        {!compact && (
          <p className="mt-0.5 text-xs leading-relaxed text-muted">{message}</p>
        )}
        {compact && (
          <p className="mt-0.5 line-clamp-1 text-xs text-muted">{message}</p>
        )}

        <p className="mt-1 text-[10px] text-muted/70">{formatDate(createdAt)}</p>
      </div>

      {/* Delete button — full page only */}
      {!compact && onDelete && (
        <button
          type="button"
          onClick={() => onDelete(_id)}
          title="Delete notification"
          className="mt-0.5 shrink-0 rounded-md p-1 text-muted hover:bg-red-50 hover:text-red-500 transition-colors"
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}
