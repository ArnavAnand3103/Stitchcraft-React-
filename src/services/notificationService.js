import api from "./api";

const notificationService = {
  // Get all notifications for logged-in user
  getAll: () => api.get("/notifications"),

  // Get unread count
  getUnreadCount: () => api.get("/notifications/unread-count"),

  // Mark a single notification as read
  markRead: (id) => api.put(`/notifications/${id}`),

  // Mark all notifications as read
  markAllRead: () => api.put("/notifications/mark-all-read"),

  // Delete a notification
  deleteOne: (id) => api.delete(`/notifications/${id}`),
};

export default notificationService;
