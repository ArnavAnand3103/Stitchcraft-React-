import api from "./api.js";

export const tailorService = {
  getTailors: (params = {}) => api.get("/tailors", { params }).then((r) => r.data),
  updateStatus: (id, approvalStatus) =>
    api.put(`/tailors/${id}/status`, { approvalStatus }).then((r) => r.data),
  deleteTailor: (id) => api.delete(`/tailors/${id}`).then((r) => r.data),
};

export default tailorService;
