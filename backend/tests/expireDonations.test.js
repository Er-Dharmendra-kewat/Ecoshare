import assert from "node:assert/strict";
import test from "node:test";
import Donation from "../models/Donation.js";
import { expireFoodDonations } from "../utils/expireDonations.js";

test("food donations expire after their selected expiry date", async (t) => {
  t.mock.timers.enable({
    apis: ["Date"],
    now: new Date("2026-12-01T10:00:00.000Z"),
  });
  const updateMany = t.mock.method(Donation, "updateMany", async () => ({
    modifiedCount: 1,
  }));
  const now = new Date();
  const expectedCutoff = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  const expiredCount = await expireFoodDonations();

  assert.equal(expiredCount, 1);
  assert.deepEqual(updateMany.mock.calls[0].arguments[0], {
    category: "food",
    status: { $in: ["available", "claimed"] },
    expiryDate: { $ne: null, $lt: expectedCutoff },
  });
  assert.deepEqual(updateMany.mock.calls[0].arguments[1], {
    $set: { status: "expired" },
  });
});
