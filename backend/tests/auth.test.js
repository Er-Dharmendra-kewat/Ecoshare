import test from "node:test";
import assert from "node:assert/strict";
import Admin from "../models/Admin.js";
import Donor from "../models/Donor.js";
import LegacyUser from "../models/LegacyUser.js";
import NGO from "../models/NGO.js";
import { createAccount, hashPassword } from "../services/accountService.js";
import { login } from "../controllers/authController.js";
import { registerSchema } from "../validators/authValidators.js";

const accountModels = [Admin, Donor, NGO, LegacyUser];
const withAccountLookup = async (account, run, matchedModel = Donor) => {
  const originals = accountModels.map((Model) => Model.findOne);
  accountModels.forEach((Model) => {
    Model.findOne = () => ({
      select() {
        return this;
      },
      then(resolve, reject) {
        return Promise.resolve(Model === matchedModel ? account : null).then(
          resolve,
          reject
        );
      },
    });
  });

  try {
    await run();
  } finally {
    accountModels.forEach((Model, index) => {
      Model.findOne = originals[index];
    });
  }
};

test("NGO account creation stores its email through the ngos collection model", async (t) => {
  const create = t.mock.method(NGO, "create", async (account) => account);
  const account = await createAccount("ngo", {
    name: "Community Aid",
    email: "community@example.com",
    password: "example-password",
    organizationName: "Community Aid",
  });

  assert.equal(NGO.collection.collectionName, "ngos");
  assert.equal(create.mock.callCount(), 1);
  assert.equal(create.mock.calls[0].arguments[0].email, "community@example.com");
  assert.equal(create.mock.calls[0].arguments[0].password, undefined);
  assert.equal(account.email, "community@example.com");
});

test("public registration accepts donors and rejects admins", () => {
  const donor = registerSchema.safeParse({
    name: "Test Donor",
    email: "donor@example.com",
    password: "example-password",
    role: "donor",
  });
  const admin = registerSchema.safeParse({
    name: "Test Admin",
    email: "admin@example.com",
    password: "example-password",
    role: "admin",
  });

  assert.equal(donor.success, true);
  assert.equal(admin.success, false);
});

test("NGO registration requires organization identity fields", () => {
  const result = registerSchema.safeParse({
    name: "NGO User",
    email: "ngo@example.com",
    password: "example-password",
    role: "ngo",
  });

  assert.equal(result.success, false);
  assert.ok(result.error.issues.some((issue) => issue.path[0] === "organizationName"));
});

test("login allows an account without email verification", async () => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-secret-with-enough-entropy";
  const account = {
      _id: "507f1f77bcf86cd799439011",
      role: "donor",
      isActive: true,
      isVerified: false,
      comparePassword: async () => true,
      toJSON: () => ({ _id: "507f1f77bcf86cd799439011", role: "donor" }),
  };

  const response = {
    statusCode: 200,
    body: null,
    cookieWasSet: false,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    cookie() {
      this.cookieWasSet = true;
    },
  };

  try {
    await withAccountLookup(account, async () => {
      await login(
        { body: { email: "ngo@example.com", password: "example-password" } },
        response,
        (error) => {
          throw error;
        }
      );
    });

    assert.equal(response.statusCode, 200);
    assert.equal(response.cookieWasSet, true);
  } finally {
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
  }
});

test("verified login sets an httpOnly cookie and never returns the JWT body", async () => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-secret-with-enough-entropy";
  const account = {
      _id: "507f1f77bcf86cd799439011",
      role: "donor",
      isActive: true,
      isVerified: true,
      comparePassword: async () => true,
      toJSON: () => ({ _id: "507f1f77bcf86cd799439011", role: "donor" }),
  };

  const response = {
    statusCode: 200,
    body: null,
    cookieOptions: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    cookie(_name, _token, options) {
      this.cookieOptions = options;
    },
  };

  try {
    await withAccountLookup(account, async () => {
      await login(
        {
          body: { email: "donor@example.com", password: "example-password" },
          get(name) {
            return name === "origin"
              ? "https://ecoshare-frontend.vercel.app"
              : undefined;
          },
        },
        response,
        (error) => {
          throw error;
        }
      );
    });

    assert.equal(response.statusCode, 200);
    assert.equal(response.cookieOptions.httpOnly, true);
    assert.equal(response.cookieOptions.secure, true);
    assert.equal(response.cookieOptions.sameSite, "none");
    assert.equal("token" in response.body, false);
  } finally {
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
  }
});

test("admin login reads the existing admin collection and returns the admin role", async () => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-secret-with-enough-entropy";
  const account = new Admin({
    _id: "507f1f77bcf86cd799439011",
    name: "Test Admin",
    email: "admin@example.com",
    password_hash: await hashPassword("example-password"),
    role: "Super Admin",
    isActive: true,
    isVerified: true,
  });
  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    cookie() {},
  };

  try {
    await withAccountLookup(
      account,
      () =>
        login(
          { body: { email: "admin@example.com", password: "example-password" } },
          response,
          (error) => {
            throw error;
          }
        ),
      Admin
    );

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.user.role, "admin");
    assert.equal(response.body.user.adminRole, "Super Admin");
    assert.equal(response.body.user.password_hash, undefined);
  } finally {
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
  }
});

test("previous users-collection credentials remain usable", async () => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-secret-with-enough-entropy";
  const account = new LegacyUser({
    _id: "507f1f77bcf86cd799439012",
    name: "Existing Donor",
    email: "existing@example.com",
    password: await hashPassword("example-password"),
    role: "donor",
    isActive: true,
    isVerified: true,
  });
  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    cookie() {},
  };

  try {
    await withAccountLookup(
      account,
      () =>
        login(
          { body: { email: "existing@example.com", password: "example-password" } },
          response,
          (error) => {
            throw error;
          }
        ),
      LegacyUser
    );

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.user.role, "donor");
  } finally {
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
  }
});
