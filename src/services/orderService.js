import api from "./api.js";

const orderService = {
  getOrders: () => api.get("/orders").then((r) => r.data),
  getOrderById: (id) => api.get(`/orders/${id}`).then((r) => r.data),
  createOrder: (data) => api.post("/orders", data).then((r) => r.data),
  updateOrder: (id, data) => api.put(`/orders/${id}`, data).then((r) => r.data),
  deleteOrder: (id) => api.delete(`/orders/${id}`).then((r) => r.data),
};

export default orderService;
