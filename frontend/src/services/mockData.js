// Mock Data & Local Storage Engine for EcoShare-AI

export const DEMO_USERS = {
  donor: {
    id: 'user-donor-1',
    name: 'Sarah Chen',
    email: 'sarah@artisanhearth.com',
    role: 'donor',
    organization: 'Artisan Hearth Bakery & Cafe',
    phone: '+1 (555) 234-5678',
    address: '142 Market Street, San Francisco, CA',
  },
  ngo: {
    id: 'user-ngo-1',
    name: 'Marcus Vance',
    email: 'marcus@greenearthoutreach.org',
    role: 'ngo',
    organization: 'Green Earth Outreach',
    phone: '+1 (555) 876-5432',
    address: '890 Mission St, San Francisco, CA',
    isVerified: true,
    capacityMealsPerDay: 400,
  },
  admin: {
    id: 'user-admin-1',
    name: 'Alex Mercer',
    email: 'admin@ecoshare.ai',
    role: 'admin',
    organization: 'EcoShare Operations Team',
    phone: '+1 (555) 999-0000',
    address: 'EcoShare HQ, 500 Howard St, San Francisco, CA',
  },
};

const INITIAL_DONATIONS = [
  {
    id: 'don-1',
    donorId: 'user-donor-1',
    donorName: 'Artisan Hearth Bakery & Cafe',
    title: '50 Catered Gourmet Bento Meals',
    category: 'prepared_food',
    quantity: '50 meals (sealed containers)',
    description: 'Freshly prepared corporate lunch event over-catering. Individually sealed sushi, roasted chicken, and vegan bento boxes stored in commercial refrigeration.',
    expiryHours: 8,
    expiryDate: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
    status: 'available',
    location: {
      address: '142 Market Street, San Francisco, CA',
      distance: '1.2 km away',
      lat: 37.7915,
      lng: -122.3995,
    },
    images: [
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
    ],
    aiAnalysis: {
      freshnessScore: 96,
      qualityGrade: 'A+',
      detectedItems: ['Prepared Rice', 'Grilled Chicken', 'Steamed Greens', 'Sealed Trays'],
      ocrExtractedDate: 'Consume by today 10:00 PM',
      temperatureRequirement: 'Keep below 4°C / 40°F',
    },
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
  {
    id: 'don-2',
    donorId: 'user-donor-2',
    donorName: 'Sun Valley Organic Farms',
    title: '120 kg Fresh Farm Gala Apples & Pears',
    category: 'fresh_produce',
    quantity: '6 crates (approx 120 kg)',
    description: 'Surplus organic orchard harvest. Crisp, intact, slight cosmetic variations but perfectly sweet and nutritious.',
    expiryHours: 96,
    expiryDate: new Date(Date.now() + 96 * 3600 * 1000).toISOString(),
    status: 'available',
    location: {
      address: '320 4th Street, San Francisco, CA',
      distance: '2.5 km away',
      lat: 37.7825,
      lng: -122.4012,
    },
    images: [
      'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80',
    ],
    aiAnalysis: {
      freshnessScore: 93,
      qualityGrade: 'A',
      detectedItems: ['Apples', 'Pears', 'Fresh Orchard Fruit'],
      ocrExtractedDate: 'Harvest date: Yesterday',
      temperatureRequirement: 'Cool ambient or refrigerated',
    },
    createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
  },
  {
    id: 'don-3',
    donorId: 'user-donor-1',
    donorName: 'Artisan Hearth Bakery & Cafe',
    title: '45 Artisan Sourdough Loaves & Pastries',
    category: 'bakery',
    quantity: '45 items in food-safe bakery bags',
    description: 'End-of-day whole grain sourdough boules, seeded baguettes, and assorted croissants baked early this morning.',
    expiryHours: 24,
    expiryDate: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    status: 'available',
    location: {
      address: '142 Market Street, San Francisco, CA',
      distance: '1.2 km away',
      lat: 37.7915,
      lng: -122.3995,
    },
    images: [
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
    ],
    aiAnalysis: {
      freshnessScore: 91,
      qualityGrade: 'A',
      detectedItems: ['Sourdough Bread', 'Baguettes', 'Baked Pastries'],
      ocrExtractedDate: 'Best before: Tomorrow',
      temperatureRequirement: 'Room temperature dry storage',
    },
    createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
  },
  {
    id: 'don-4',
    donorId: 'user-donor-3',
    donorName: 'Downtown Supermarket Depot',
    title: '80 Assorted Canned Soups & Dry Legumes',
    category: 'packaged_groceries',
    quantity: '4 cartons (80 units total)',
    description: 'High-protein lentil soups, black beans, chickpeas, and brown rice packets in pristine, undamaged original packaging.',
    expiryHours: 2160,
    expiryDate: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString(),
    status: 'available',
    location: {
      address: '750 Folsom St, San Francisco, CA',
      distance: '3.1 km away',
      lat: 37.7842,
      lng: -122.4028,
    },
    images: [
      'https://images.unsplash.com/photo-1584473457406-6240486418e9?w=600&auto=format&fit=crop&q=80',
    ],
    aiAnalysis: {
      freshnessScore: 99,
      qualityGrade: 'A+',
      detectedItems: ['Canned Goods', 'Dry Legumes', 'Shelf Stable Staples'],
      ocrExtractedDate: 'EXP: DEC 2026',
      temperatureRequirement: 'Ambient shelf storage',
    },
    createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
  },
  {
    id: 'don-5',
    donorId: 'user-donor-4',
    donorName: 'Bay Bistro & Grill',
    title: '35 Trays Creamy Roasted Vegetable Lasagna',
    category: 'prepared_food',
    quantity: '35 catering trays (approx 70 portions)',
    description: 'Hot-held catering overage chilled within safe temperature standards (HACCP compliant).',
    expiryHours: 6,
    expiryDate: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
    status: 'claimed',
    claimedBy: 'user-ngo-1',
    claimedByName: 'Green Earth Outreach',
    pickupId: 'pick-1',
    location: {
      address: '220 Embarcadero, San Francisco, CA',
      distance: '1.8 km away',
      lat: 37.7944,
      lng: -122.3938,
    },
    images: [
      'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=600&auto=format&fit=crop&q=80',
    ],
    aiAnalysis: {
      freshnessScore: 89,
      qualityGrade: 'B+',
      detectedItems: ['Vegetable Lasagna', 'Cheese', 'Tomato Sauce'],
      ocrExtractedDate: 'Cooked today 11:30 AM',
      temperatureRequirement: 'Refrigerate immediately',
    },
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
  },
  {
    id: 'don-6',
    donorId: 'user-donor-2',
    donorName: 'Sun Valley Organic Farms',
    title: '20 Crates Hydroponic Spinach & Butter Lettuce',
    category: 'fresh_produce',
    quantity: '20 crates',
    description: 'Delivered and distributed to local community shelter kitchen yesterday afternoon.',
    expiryHours: 0,
    expiryDate: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    status: 'completed',
    claimedBy: 'user-ngo-1',
    claimedByName: 'Green Earth Outreach',
    location: {
      address: '320 4th Street, San Francisco, CA',
      distance: '2.5 km away',
      lat: 37.7825,
      lng: -122.4012,
    },
    images: [
      'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&auto=format&fit=crop&q=80',
    ],
    aiAnalysis: {
      freshnessScore: 94,
      qualityGrade: 'A',
      detectedItems: ['Spinach', 'Lettuce', 'Greens'],
      ocrExtractedDate: 'Harvest: 2 days ago',
      temperatureRequirement: 'Cool storage',
    },
    createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
  },
];

const INITIAL_PICKUPS = [
  {
    id: 'pick-1',
    donationId: 'don-5',
    donationTitle: '35 Trays Creamy Roasted Vegetable Lasagna',
    ngoId: 'user-ngo-1',
    ngoName: 'Green Earth Outreach',
    donorName: 'Bay Bistro & Grill',
    pickupAddress: '220 Embarcadero, San Francisco, CA',
    destinationAddress: '890 Mission St, San Francisco, CA',
    scheduledTime: new Date(Date.now() + 2 * 3600 * 1000).toISOString(),
    status: 'scheduled',
    estimatedTravelTime: '12 mins',
    contactPerson: 'Chef Marco',
    contactPhone: '+1 (555) 345-9012',
    instructions: 'Ring back kitchen delivery bell. Use thermal hot/cold insulated carriers.',
  },
  {
    id: 'pick-2',
    donationId: 'don-6',
    donationTitle: '20 Crates Hydroponic Spinach & Butter Lettuce',
    ngoId: 'user-ngo-1',
    ngoName: 'Green Earth Outreach',
    donorName: 'Sun Valley Organic Farms',
    pickupAddress: '320 4th Street, San Francisco, CA',
    destinationAddress: '890 Mission St, San Francisco, CA',
    scheduledTime: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
    completedTime: new Date(Date.now() - 25 * 3600 * 1000).toISOString(),
    status: 'completed',
    estimatedTravelTime: '15 mins',
    contactPerson: 'David Miller',
    contactPhone: '+1 (555) 432-1098',
    instructions: 'Loading dock bay 2. Completed without issues.',
  },
];

const INITIAL_NGOS = [
  {
    id: 'ngo-org-1',
    name: 'Green Earth Outreach',
    contactPerson: 'Marcus Vance',
    email: 'marcus@greenearthoutreach.org',
    registrationNumber: '501c3-CA-88912',
    verified: true,
    mealsDistributed: 14200,
    serviceArea: 'Downtown & SOMA, San Francisco',
    vehicleTypes: ['2x Refrigerated Cargo Vans'],
    submittedDate: '2025-10-12',
  },
  {
    id: 'ngo-org-2',
    name: 'Hope & Harvest Community Kitchen',
    contactPerson: 'Elena Rostova',
    email: 'elena@hopeharvest.org',
    registrationNumber: '501c3-CA-94102',
    verified: false,
    mealsDistributed: 0,
    serviceArea: 'Mission District & Potrero Hill',
    vehicleTypes: ['1x Temperature-controlled Van'],
    submittedDate: '2026-09-08',
    documents: ['IRS_Determination_Letter.pdf', 'Health_Department_Permit.pdf'],
  },
  {
    id: 'ngo-org-3',
    name: 'Metro Youth & Family Shelter Network',
    contactPerson: 'Kareem Washington',
    email: 'kareem@metroshelters.org',
    registrationNumber: '501c3-CA-99318',
    verified: false,
    mealsDistributed: 0,
    serviceArea: 'Tenderloin & Civic Center',
    vehicleTypes: ['2x Cargo Vans'],
    submittedDate: '2026-09-11',
    documents: ['501c3_Tax_Exempt_Status.pdf', 'Board_Resolution.pdf'],
  },
];

// Helper to initialize local storage
function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(`ecoshare_${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(`ecoshare_${key}`, JSON.stringify(value));
  } catch (err) {
    console.error('Storage error:', err);
  }
}

export const mockStore = {
  getDonations: () => loadFromStorage('donations', INITIAL_DONATIONS),
  
  saveDonation: (donation) => {
    const donations = loadFromStorage('donations', INITIAL_DONATIONS);
    const newDonation = {
      ...donation,
      id: `don-${Date.now()}`,
      status: 'available',
      createdAt: new Date().toISOString(),
      images: donation.images?.length
        ? donation.images
        : ['https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80'],
      aiAnalysis: donation.aiAnalysis || {
        freshnessScore: 95,
        qualityGrade: 'A',
        detectedItems: [donation.title || 'Prepared Foods'],
        ocrExtractedDate: 'Valid for redistribution',
        temperatureRequirement: 'Standard food safe handling',
      },
    };
    donations.unshift(newDonation);
    saveToStorage('donations', donations);
    return newDonation;
  },

  claimDonation: (donationId, ngoUser) => {
    const donations = loadFromStorage('donations', INITIAL_DONATIONS);
    const index = donations.findIndex((d) => d.id === donationId);
    if (index === -1) throw new Error('Donation not found');

    const pickupId = `pick-${Date.now()}`;
    donations[index].status = 'claimed';
    donations[index].claimedBy = ngoUser.id;
    donations[index].claimedByName = ngoUser.organization || ngoUser.name;
    donations[index].pickupId = pickupId;
    saveToStorage('donations', donations);

    // Also create pickup
    const pickups = loadFromStorage('pickups', INITIAL_PICKUPS);
    const newPickup = {
      id: pickupId,
      donationId: donations[index].id,
      donationTitle: donations[index].title,
      ngoId: ngoUser.id,
      ngoName: ngoUser.organization || ngoUser.name,
      donorName: donations[index].donorName || 'Artisan Hearth Bakery',
      pickupAddress: donations[index].location?.address || '142 Market Street, San Francisco, CA',
      destinationAddress: ngoUser.address || '890 Mission St, San Francisco, CA',
      scheduledTime: new Date(Date.now() + 3 * 3600 * 1000).toISOString(),
      status: 'scheduled',
      estimatedTravelTime: '14 mins',
      contactPerson: 'Donor Dispatcher',
      contactPhone: '+1 (555) 234-5678',
      instructions: 'Please bring food safe containers or insulated bags.',
    };
    pickups.unshift(newPickup);
    saveToStorage('pickups', pickups);

    return { donation: donations[index], pickup: newPickup };
  },

  updateDonationStatus: (donationId, newStatus) => {
    const donations = loadFromStorage('donations', INITIAL_DONATIONS);
    const index = donations.findIndex((d) => d.id === donationId);
    if (index !== -1) {
      donations[index].status = newStatus;
      saveToStorage('donations', donations);
    }
  },

  getPickups: () => loadFromStorage('pickups', INITIAL_PICKUPS),

  completePickup: (pickupId) => {
    const pickups = loadFromStorage('pickups', INITIAL_PICKUPS);
    const index = pickups.findIndex((p) => p.id === pickupId);
    if (index !== -1) {
      pickups[index].status = 'completed';
      pickups[index].completedTime = new Date().toISOString();
      saveToStorage('pickups', pickups);

      // also mark donation completed
      mockStore.updateDonationStatus(pickups[index].donationId, 'completed');
    }
  },

  getNGOs: () => loadFromStorage('ngos', INITIAL_NGOS),

  verifyNGO: (ngoId, isApproved) => {
    const ngos = loadFromStorage('ngos', INITIAL_NGOS);
    const index = ngos.findIndex((n) => n.id === ngoId);
    if (index !== -1) {
      ngos[index].verified = isApproved;
      saveToStorage('ngos', ngos);
    }
  },

  getPlatformStats: () => {
    const donations = loadFromStorage('donations', INITIAL_DONATIONS);
    const pickups = loadFromStorage('pickups', INITIAL_PICKUPS);
    const ngos = loadFromStorage('ngos', INITIAL_NGOS);

    const totalDonations = donations.length;
    const completedPickups = pickups.filter((p) => p.status === 'completed').length;
    const activePickups = pickups.filter((p) => p.status === 'scheduled').length;
    const verifiedNGOs = ngos.filter((n) => n.verified).length;

    return {
      mealsRescued: 14850 + totalDonations * 45,
      co2KgAvoided: 8420 + totalDonations * 22,
      activePartners: 38 + verifiedNGOs,
      completionRate: '98.4%',
      totalDonations,
      completedPickups,
      activePickups,
      verifiedNGOs,
    };
  },

  simulateAIAnalysis: (title, category) => {
    const freshness = Math.floor(Math.random() * 8) + 91; // 91% - 98%
    const grade = freshness >= 95 ? 'A+' : freshness >= 90 ? 'A' : 'B+';
    
    let detected = ['Perishable Nutrition'];
    if (category === 'prepared_food') detected = ['Sealed Entrees', 'Hot/Cold Portioned Meals', 'Balanced Nutrients'];
    else if (category === 'fresh_produce') detected = ['Fresh Greens', 'High Vitamin Content', 'Organic Quality'];
    else if (category === 'bakery') detected = ['Artisan Loaves', 'Oven Fresh Grains', 'Dry Packed'];
    else detected = ['Pantry Staples', 'Hermetically Sealed', 'Long Shelf Life'];

    return {
      freshnessScore: freshness,
      qualityGrade: grade,
      detectedItems: detected,
      ocrExtractedDate: 'Verified safe: Expiry detected within optimal redistribution window',
      temperatureRequirement: category === 'prepared_food' ? 'Refrigerate under 4°C' : 'Cool dry environment',
      safetyClearance: true,
    };
  },
};

export default mockStore;
