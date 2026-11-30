import api from "./api.js";
import donationService from "./donationService.js";

export const mapService = {
  geocodeAddress: (address) => api.post("/maps/geocode", { address }),
  getTravelInfo: (donationId, coordinates) =>
    donationService.getTravelInfo(donationId, coordinates),
};

export default mapService;
