"use client";

import DashboardLayout from "@/components/layout/DashboardLayout";
import NotificationList from "@/components/notifications/NotificationList";
import { Bell } from "lucide-react";

export default function AdminNotificationsPage() {
  return (
    <DashboardLayout defaultTab="notifications">
      <div className="space-y-6">
        {/* Page heading */}
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50">
            <Bell size={22} className="text-blue-600" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-espresso">Admin Notifications</h1>
            <p className="text-sm text-muted">Trial requests, bookings and payment alerts</p>
          </div>
        </div>

        <NotificationList />
      </div>
    </DashboardLayout>
  );
}
