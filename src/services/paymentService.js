import api from "./api.js";

const paymentService = {
  getPayments: () => api.get("/payments").then((r) => r.data),
  getPaymentById: (id) => api.get(`/payments/${id}`).then((r) => r.data),
  createPayment: (data) => api.post("/payments", data).then((r) => r.data),
  createRazorpayOrder: (data) => api.post("/payments/razorpay/order", data).then((r) => r.data),
  verifyRazorpayPayment: (data) => api.post("/payments/razorpay/verify", data).then((r) => r.data),
  updatePayment: (id, data) => api.put(`/payments/${id}`, data).then((r) => r.data),
  getStats: () => api.get("/payments/stats").then((r) => r.data),
};

export default paymentService;
