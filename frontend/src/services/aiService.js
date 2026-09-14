import mockStore from './mockData';

export const aiService = {
  // Simulates vision model scanning food photo and calculating freshness & safety
  analyzeImage: async (imageFileOrUrl, title = '', category = 'prepared_food') => {
    await new Promise((res) => setTimeout(res, 600)); // simulate AI processing time
    return mockStore.simulateAIAnalysis(title, category);
  },

  // Simulates OCR extracting expiration timestamp and safety markers
  extractExpiryOcr: async (imageFileOrUrl) => {
    await new Promise((res) => setTimeout(res, 500));
    return {
      ocrDetectedText: 'BEST BY 24 HOURS AFTER PACKING - KEEP CHILLED',
      parsedDate: new Date(Date.now() + 24 * 3600 * 1000).toLocaleDateString(),
      confidence: 0.96,
      safeForDistribution: true,
    };
  },

  // Conversational AI agent for NGOs and Donors
  askAssistant: async (query, chatHistory = []) => {
    await new Promise((res) => setTimeout(res, 400));
    const q = query.toLowerCase();

    if (q.includes('temperature') || q.includes('chilled') || q.includes('refrigerat')) {
      return {
        reply: "For prepared hot meals, cooling must comply with the 2-stage standard: cooled from 60°C to 21°C within 2 hours, and to 4°C within 4 hours. Always transport in pre-chilled insulated thermal cambros.",
        suggestions: ['How to check seal integrity?', 'Max transport radius for hot meals?', 'Recommended container labeling'],
      };
    }

    if (q.includes('route') || q.includes('traffic') || q.includes('pickup') || q.includes('fast')) {
      return {
        reply: "Based on current traffic and cold-chain constraints: Pick up Bay Bistro first (expires in 6h), then Artisan Hearth bakery. This minimizes transit temperature fluctuations and saves 3.4 km.",
        suggestions: ['Show turn-by-turn route map', 'Calculate fuel and CO2 savings', 'Notify donor of arrival'],
      };
    }

    if (q.includes('allergen') || q.includes('safety') || q.includes('liability')) {
      return {
        reply: "Under the Bill Emerson Good Samaritan Food Donation Act, donors and NGOs are protected from civil and criminal liability when donating wholesome food in good faith. Always ensure major allergens (peanuts, dairy, gluten, soy) are marked.",
        suggestions: ['Generate allergen checklist', 'View food safety guideline PDF', 'Standard liability waiver'],
      };
    }

    return {
      reply: `EcoShare AI analysis: Regarding "${query}", we recommend cross-referencing your NGO capacity with the donation expiration window. High-perishable items should be scheduled for direct redistribution within 3 hours of collection.`,
      suggestions: ['Check nearby pending pickups', 'Optimize route order', 'Ask food safety question'],
    };
  },
};

export default aiService;
