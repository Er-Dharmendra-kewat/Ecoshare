import assert from 'node:assert/strict';
import test from 'node:test';
import Donation from '../src/models/Donation.js';
import { createDonation } from '../src/controllers/donationController.js';

test('createDonation stores a donation for the authenticated donor', async (t) => {
  const savedDonation = { _id: 'donation-id', title: 'Prepared meals' };
  const create = t.mock.method(Donation, 'create', async () => savedDonation);
  let responseStatus;
  let responseBody;

  const response = {
    status(status) {
      responseStatus = status;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    },
  };

  await createDonation(
    {
      user: { id: 'donor-id' },
      body: {
        title: 'Prepared meals',
        description: 'Freshly prepared',
        category: 'prepared_food',
        quantity: '10 boxes',
      },
    },
    response
  );

  assert.equal(create.mock.callCount(), 1);
  assert.deepEqual(create.mock.calls[0].arguments[0], {
    donor: 'donor-id',
    title: 'Prepared meals',
    description: 'Freshly prepared',
    category: 'prepared_food',
    quantity: '10 boxes',
    expiryDate: undefined,
    images: undefined,
    location: undefined,
  });
  assert.equal(responseStatus, 201);
  assert.deepEqual(responseBody.donation, savedDonation);
});
