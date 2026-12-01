import assert from "node:assert/strict";
import test from "node:test";
import Donation from "../models/Donation.js";
import { getTravelInfo } from "../controllers/mapsController.js";

const donation = {
  status: "available",
  location: { coordinates: [4, 3] },
  pickupAddress: "Sample pickup address",
};

const runTravelRequest = async (t, fetchResponse) => {
  const previousKey = process.env.GOOGLE_MAPS_SERVER_KEY;
  process.env.GOOGLE_MAPS_SERVER_KEY = "test-maps-key";
  t.after(() => {
    if (previousKey === undefined) {
      delete process.env.GOOGLE_MAPS_SERVER_KEY;
    } else {
      process.env.GOOGLE_MAPS_SERVER_KEY = previousKey;
    }
  });

  t.mock.method(Donation, "findById", async () => donation);
  const fetch = t.mock.method(globalThis, "fetch", async () => fetchResponse);
  const response = {
    body: null,
    statusCode: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  await getTravelInfo(
    {
      params: { id: "donation-id" },
      query: {},
      user: { role: "ngo", location: { coordinates: [2, 1] } },
    },
    response,
    (error) => {
      throw error;
    }
  );
  return { fetch, response };
};

test("travel info uses the Routes API and returns its driving distance and duration", async (t) => {
  const { fetch, response } = await runTravelRequest(t, {
    ok: true,
    status: 200,
    json: async () => [
      {
        originIndex: 0,
        destinationIndex: 0,
        status: {},
        condition: "ROUTE_EXISTS",
        distanceMeters: 1234,
        duration: "120s",
      },
    ],
  });

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.travel.provider, "google");
  assert.equal(response.body.travel.distanceText, "1.2 km");
  assert.equal(response.body.travel.durationText, "2 min");

  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, "https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix");
  assert.equal(options.method, "POST");
  assert.equal(options.headers["X-Goog-Api-Key"], "test-maps-key");
  assert.equal(
    options.headers["X-Goog-FieldMask"],
    "originIndex,destinationIndex,duration,distanceMeters,status,condition"
  );
  assert.deepEqual(JSON.parse(options.body).origins[0].waypoint.location.latLng, {
    latitude: 1,
    longitude: 2,
  });
});

test("travel info exposes a safe Routes API permission status when Google rejects the request", async (t) => {
  t.mock.method(console, "warn", () => {});
  const { response } = await runTravelRequest(t, {
    ok: false,
    status: 403,
    json: async () => ({}),
  });

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.travel.provider, "estimate");
  assert.equal(response.body.travel.googleFailureStatus, "PERMISSION_DENIED");
});
