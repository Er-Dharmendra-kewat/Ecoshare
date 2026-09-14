import mockStore from './mockData';

export const donationService = {
  getAllDonations: async (filters = {}) => {
    // Simulate brief network latency for realistic feel
    await new Promise((res) => setTimeout(res, 100));
    let donations = mockStore.getDonations();

    if (filters.status) {
      donations = donations.filter((d) => d.status === filters.status);
    }
    if (filters.category && filters.category !== 'all') {
      donations = donations.filter((d) => d.category === filters.category);
    }
    if (filters.donorId) {
      donations = donations.filter((d) => d.donorId === filters.donorId);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      donations = donations.filter(
        (d) => d.title.toLowerCase().includes(q) || d.description?.toLowerCase().includes(q)
      );
    }
    return donations;
  },

  getDonationById: async (id) => {
    await new Promise((res) => setTimeout(res, 80));
    const donations = mockStore.getDonations();
    const found = donations.find((d) => d.id === id);
    if (!found) throw new Error(`Donation with ID ${id} not found`);
    return found;
  },

  createDonation: async (donationData) => {
    await new Promise((res) => setTimeout(res, 200));
    return mockStore.saveDonation(donationData);
  },

  claimDonation: async (donationId, ngoUser) => {
    await new Promise((res) => setTimeout(res, 250));
    return mockStore.claimDonation(donationId, ngoUser);
  },

  updateStatus: async (donationId, status) => {
    await new Promise((res) => setTimeout(res, 100));
    mockStore.updateDonationStatus(donationId, status);
    return { success: true };
  },
};

export default donationService;
