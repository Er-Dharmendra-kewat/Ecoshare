import api from "./api.js";

/**
 * Donation API helpers. The Axios interceptor already unwraps response.data.
 */
export const donationService = {
  createDonation: (formData) => api.post("/donations", formData),
  getMyDonations: (params = {}) => api.get("/donations/my", { params }),
  getDonationById: (id) => api.get(`/donations/${id}`),
  updateDonation: (id, formData) => api.put(`/donations/${id}`, formData),
  deleteDonation: (id) => api.delete(`/donations/${id}`),

  browseDonations: (params = {}) => api.get("/donations", { params }),
  claimDonation: (id) => api.post(`/donations/${id}/claim`),
  collectDonation: (id) => api.put(`/donations/${id}/collect`),
  getMyClaims: (params = {}) => api.get("/donations/claimed/mine", { params }),
  getTravelInfo: (id, params = {}) => api.get(`/donations/${id}/travel`, { params }),

  getDonorStats: () => api.get("/donations/stats/donor"),
  getNgoStats: () => api.get("/donations/stats/ngo"),
};

export default donationService;
