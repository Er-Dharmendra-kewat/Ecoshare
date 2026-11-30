import Donation from "../models/Donation.js";

/**
 * Mark food donations as expired when their expiryDate is in the past.
 * Called automatically whenever NGOs search, and also on a timer in server.js.
 */
export const expireFoodDonations = async () => {
  const result = await Donation.updateMany(
    {
      category: "food",
      status: { $in: ["available", "claimed"] },
      expiryDate: { $ne: null, $lt: new Date() },
    },
    { $set: { status: "expired" } }
  );

  return result.modifiedCount || 0;
};
