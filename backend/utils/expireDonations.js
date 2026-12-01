import Donation from "../models/Donation.js";

/**
 * Mark food donations as expired after their expiry date has ended.
 * Called automatically whenever NGOs search, and also on a timer in server.js.
 */
export const expireFoodDonations = async () => {
  const now = new Date();
  const expiryDateCutoff = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  const result = await Donation.updateMany(
    {
      category: "food",
      status: { $in: ["available", "claimed"] },
      expiryDate: { $ne: null, $lt: expiryDateCutoff },
    },
    { $set: { status: "expired" } }
  );

  return result.modifiedCount || 0;
};
