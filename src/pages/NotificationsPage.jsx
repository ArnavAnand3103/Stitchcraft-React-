"use client";

import DashboardLayout from "@/components/layout/DashboardLayout";
import NotificationList from "@/components/notifications/NotificationList";
import { Bell } from "lucide-react";

export default function NotificationsPage() {
  return (
    <DashboardLayout defaultTab="notifications">
      <div className="space-y-6">
        {/* Page heading */}
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-champagne/15">
            <Bell size={22} className="text-champagne" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-espresso">Notifications</h1>
            <p className="text-sm text-muted">Your activity updates and alerts</p>
          </div>
        </div>

        <NotificationList />
      </div>
    </DashboardLayout>
  );
}
