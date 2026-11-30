import api from "./api.js";

export const adminService = {
  getStats: () => api.get("/admin/stats"),
  getDonations: (params = {}) => api.get("/admin/donations", { params }),
  expireDonations: () => api.put("/admin/donations/expire"),
  deleteDonation: (id) => api.delete(`/admin/donations/${id}`),
};

export default adminService;
