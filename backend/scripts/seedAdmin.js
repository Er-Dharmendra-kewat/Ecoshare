import dotenv from "dotenv";
import { resolve } from "node:path";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Admin from "../models/Admin.js";
import LegacyUser from "../models/LegacyUser.js";
import {
  findAccountsByEmail,
  getAccountRole,
  hashPassword,
} from "../services/accountService.js";

// Load backend/.env relative to backend/scripts/seedAdmin.js
dotenv.config({ path: resolve(import.meta.dirname, "../.env") });

const seedAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME?.trim() || "EcoShare Admin";

    if (!email || !password) {
      throw new Error(
        "ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env before running seed:admin."
      );
    }

    if (password.length < 6) {
      throw new Error("ADMIN_PASSWORD must be at least 6 characters long.");
    }

    await connectDB();

    const admin = await Admin.findOne({ email });
    if (admin) {
      console.log(`Admin account already exists for ${email}. No changes made.`);
      return;
    }

    const legacyAdmin = await LegacyUser.findOne({ email, role: "admin" }).select(
      "+password +passwordChangedAt +emailVerificationTokenHash +emailVerificationExpiresAt +passwordResetTokenHash +passwordResetExpiresAt"
    );
    if (legacyAdmin) {
      const migratedAdmin = await Admin.create({
        _id: legacyAdmin._id,
        name: legacyAdmin.name,
        email: legacyAdmin.email,
        password_hash: legacyAdmin.password,
        passwordChangedAt: legacyAdmin.passwordChangedAt,
        isVerified: legacyAdmin.isVerified,
        isActive: legacyAdmin.isActive,
        emailVerificationTokenHash: legacyAdmin.emailVerificationTokenHash,
        emailVerificationExpiresAt: legacyAdmin.emailVerificationExpiresAt,
        passwordResetTokenHash: legacyAdmin.passwordResetTokenHash,
        passwordResetExpiresAt: legacyAdmin.passwordResetExpiresAt,
        role: "Super Admin",
      });

      try {
        await legacyAdmin.deleteOne();
      } catch (error) {
        await migratedAdmin.deleteOne();
        throw error;
      }

      console.log(`Migrated the existing admin account into the admins collection.`);
      return;
    }

    const existingAccounts = await findAccountsByEmail(email, "");
    if (existingAccounts.length) {
      if (!existingAccounts.some((account) => getAccountRole(account) === "admin")) {
        console.error(`A non-admin account with email ${email} already exists. Use a different ADMIN_EMAIL.`);
        process.exitCode = 1;
      }
      return;
    }

    await Admin.create({
      name,
      email,
      password_hash: await hashPassword(password),
      role: "Super Admin",
      isVerified: true,
      isActive: true,
    });

    console.log(`Initial admin account created successfully for ${email}`);
  } catch (error) {
    console.error("Admin seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedAdmin();
