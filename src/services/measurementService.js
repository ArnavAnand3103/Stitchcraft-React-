import api from "./api.js";

export const measurementService = {
  getMeasurements: (params = {}) => api.get("/measurements", { params }).then((r) => r.data),
  getStats: () => api.get("/measurements/stats").then((r) => r.data),
  getMeasurementById: (id) => api.get(`/measurements/${id}`).then((r) => r.data),
  createMeasurement: (data) => api.post("/measurements", data).then((r) => r.data),
  updateMeasurement: (id, data) => api.put(`/measurements/${id}`, data).then((r) => r.data),
  deleteMeasurement: (id) => api.delete(`/measurements/${id}`).then((r) => r.data),
};

export default measurementService;
