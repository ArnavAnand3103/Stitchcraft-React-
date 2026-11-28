import api from "./api.js";

export const fabricService = {
  getFabrics: (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.category && params.category !== "All") query.append("category", params.category);
    if (params.color && params.color !== "All") query.append("color", params.color);
    const qs = query.toString();
    return api.get(`/fabrics${qs ? `?${qs}` : ""}`).then((r) => r.data);
  },

  getStats: () => api.get("/fabrics/stats").then((r) => r.data),
  getFabricById: (id) => api.get(`/fabrics/${id}`).then((r) => r.data),
  createFabric: (data) => api.post("/fabrics", data).then((r) => r.data),
  updateFabric: (id, data) => api.put(`/fabrics/${id}`, data).then((r) => r.data),
  deleteFabric: (id) => api.delete(`/fabrics/${id}`).then((r) => r.data),

  createSelection: (data) => api.post("/fabric-selections", data).then((r) => r.data),
  getMySelections: () => api.get("/fabric-selections/my").then((r) => r.data),
  getAllSelections: () => api.get("/fabric-selections/all").then((r) => r.data),
  deleteSelection: (id) => api.delete(`/fabric-selections/${id}`).then((r) => r.data),
};

export default fabricService;
