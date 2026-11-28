import api from "./api.js";

const trialService = {
  getTrials: () => api.get("/trials").then((r) => r.data),
  getTrialById: (id) => api.get(`/trials/${id}`).then((r) => r.data),
  createTrial: (data) => api.post("/trials", data).then((r) => r.data),
  updateTrial: (id, data) => api.put(`/trials/${id}`, data).then((r) => r.data),
  deleteTrial: (id) => api.delete(`/trials/${id}`).then((r) => r.data),
};

export default trialService;
