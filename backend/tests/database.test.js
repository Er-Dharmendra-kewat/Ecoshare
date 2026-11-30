import test from "node:test";
import assert from "node:assert/strict";
import Donation from "../models/Donation.js";
import Admin from "../models/Admin.js";
import Donor from "../models/Donor.js";
import LegacyUser from "../models/LegacyUser.js";
import NGO from "../models/NGO.js";
import {
  formatDistance,
  hasValidPoint,
  haversineMeters,
} from "../utils/geo.js";

test("models use the existing MongoDB collections and account fields", () => {
  assert.equal(Admin.collection.collectionName, "admins");
  assert.equal(Donor.collection.collectionName, "donors");
  assert.equal(NGO.collection.collectionName, "ngos");
  assert.equal(Donation.collection.collectionName, "donations");
  assert.equal(LegacyUser.collection.collectionName, "users");
  assert.ok(Admin.schema.path("password_hash"));
  assert.ok(Donor.schema.path("password_hash"));
  assert.ok(NGO.schema.path("password_hash"));
  assert.ok(Donation.schema.path("imageUrl"));
  assert.ok(NGO.schema.path("certification_doc"));
});

test("NGO model maps existing registration fields to current API fields", () => {
  const ngo = new NGO({
    name: "Helping Hands",
    email: "ngo@example.com",
    password_hash: "existing-bcrypt-hash",
    phone_number: "555-0100",
    verification_status: "verified",
    certification_doc: "/uploads/private/ngo-registration.pdf",
  });

  assert.equal(ngo.phone, "555-0100");
  assert.equal(ngo.verificationStatus, "approved");
  assert.equal(ngo.registrationDocumentPath, "/uploads/private/ngo-registration.pdf");
});

test("donation schema defines a geospatial index", () => {
  const indexes = Donation.schema.indexes();
  assert.ok(indexes.some(([fields]) => fields.location === "2dsphere"));
});

test("GeoJSON coordinates are validated in longitude, latitude order", () => {
  assert.equal(hasValidPoint([77.209, 28.6139]), true);
  assert.equal(hasValidPoint([0, 20]), true);
  assert.equal(hasValidPoint([181, 28.6139]), false);
  assert.equal(hasValidPoint([0, 0]), false);
});

test("distance helpers return usable values for nearby coordinates", () => {
  const meters = haversineMeters([77.209, 28.6139], [77.219, 28.6139]);
  assert.ok(meters > 900 && meters < 1100);
  assert.equal(formatDistance(1500), "1.5 km");
});
