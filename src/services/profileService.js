import api from "./api";

const profileService = {
  getProfile:      ()       => api.get("/profile"),
  updateProfile:   (data)   => api.put("/profile", data),
  changePassword:  (data)   => api.put("/profile/change-password", data),
  getSettings:     ()       => api.get("/profile/settings"),
  updateSettings:  (data)   => api.put("/profile/settings", data),
};

export default profileService;
