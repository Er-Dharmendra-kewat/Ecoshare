import api from "./api.js";
import donationService from "./donationService.js";

export const ngoService = {
  browseDonations: (params) => donationService.browseDonations(params),
  claimDonation: (id) => donationService.claimDonation(id),
  collectDonation: (id) => donationService.collectDonation(id),
  getPickups: (params) => donationService.getMyClaims(params),
  getStats: () => donationService.getNgoStats(),
  getAdminUsers: (role) => api.get(role ? `/admin/users?role=${role}` : "/admin/users"),
};

export default ngoService;
