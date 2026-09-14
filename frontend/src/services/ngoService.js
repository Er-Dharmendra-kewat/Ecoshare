import mockStore from './mockData';

export const ngoService = {
  getAllNGOs: async () => {
    await new Promise((res) => setTimeout(res, 100));
    return mockStore.getNGOs();
  },

  verifyNGO: async (ngoId, isApproved) => {
    await new Promise((res) => setTimeout(res, 150));
    mockStore.verifyNGO(ngoId, isApproved);
    return { success: true, ngoId, isApproved };
  },

  getPickups: async (ngoId) => {
    await new Promise((res) => setTimeout(res, 100));
    const pickups = mockStore.getPickups();
    if (ngoId) {
      return pickups.filter((p) => p.ngoId === ngoId);
    }
    return pickups;
  },

  getPickupById: async (pickupId) => {
    await new Promise((res) => setTimeout(res, 80));
    const pickups = mockStore.getPickups();
    const found = pickups.find((p) => p.id === pickupId);
    if (!found) throw new Error(`Pickup with ID ${pickupId} not found`);
    return found;
  },

  completePickup: async (pickupId) => {
    await new Promise((res) => setTimeout(res, 200));
    mockStore.completePickup(pickupId);
    return { success: true };
  },
};

export default ngoService;
