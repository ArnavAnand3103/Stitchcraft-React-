import api from "./api.js";

export const adminService = {
  getDashboard: () => api.get("/admin/dashboard").then((r) => r.data),
  getTailors: (params = {}) => api.get("/admin/tailors", { params }).then((r) => r.data),
  getTailorById: (id) => api.get(`/admin/tailors/${id}`).then((r) => r.data),
  updateTailorApproval: (id, approvalStatus) =>
    api.patch(`/admin/tailors/${id}/approval`, { approvalStatus }).then((r) => r.data),
  getTailorWorkspace: (id) => api.get(`/admin/tailors/${id}/workspace`).then((r) => r.data),
  getUsers: (params = {}) => api.get("/admin/users", { params }).then((r) => r.data),
  getBookings: (params = {}) => api.get("/admin/bookings", { params }).then((r) => r.data),
  getOrders: (params = {}) => api.get("/admin/orders", { params }).then((r) => r.data),
};

export default adminService;
