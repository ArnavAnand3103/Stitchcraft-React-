import api from "./api.js";

export const customerService = {
  getCustomers: (search = "") =>
    api.get(`/customers${search ? `?search=${encodeURIComponent(search)}` : ""}`).then((r) => r.data),
  getStats: () => api.get("/customers/stats").then((r) => r.data),
  getCustomerById: (id) => api.get(`/customers/${id}`).then((r) => r.data),
  createCustomer: (data) => api.post("/customers", data).then((r) => r.data),
  updateCustomer: (id, data) => api.put(`/customers/${id}`, data).then((r) => r.data),
  deleteCustomer: (id) => api.delete(`/customers/${id}`).then((r) => r.data),
};

export default customerService;
