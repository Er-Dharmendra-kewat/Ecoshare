import mongoose from "mongoose";
import {
  addAccountFields,
  setAccountJSONTransform,
} from "./accountSchema.js";

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ["Super Admin", "Moderator", "Verifier"],
      default: "Super Admin",
      required: true,
    },
  },
  { timestamps: true }
);

addAccountFields(adminSchema);
setAccountJSONTransform(adminSchema, "admin");

const Admin =
  mongoose.models.Admin || mongoose.model("Admin", adminSchema, "admins");

export default Admin;
