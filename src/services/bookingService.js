import api from "./api.js";

const bookingService = {
  getBookings: () => api.get("/bookings").then((r) => r.data),
  getBookingById: (id) => api.get(`/bookings/${id}`).then((r) => r.data),
  createBooking: (data) => api.post("/bookings", data).then((r) => r.data),
  updateStatus: (id, status) => api.put(`/bookings/${id}`, { status }).then((r) => r.data),
  deleteBooking: (id) => api.delete(`/bookings/${id}`).then((r) => r.data),
};

export default bookingService;
