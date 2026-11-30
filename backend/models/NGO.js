import mongoose from "mongoose";
import {
  addAccountFields,
  setAccountJSONTransform,
} from "./accountSchema.js";

const ngoSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    organizationName: { type: String, trim: true, default: "" },
    registrationNumber: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    phone_number: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    certification_doc: { type: String, default: "", select: false },
    verification_status: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
    rejectionReason: { type: String, trim: true, default: "" },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        default: [0, 0],
        validate: {
          validator: (coordinates) =>
            Array.isArray(coordinates) &&
            coordinates.length === 2 &&
            coordinates[0] >= -180 &&
            coordinates[0] <= 180 &&
            coordinates[1] >= -90 &&
            coordinates[1] <= 90,
          message: "Location coordinates must be [longitude, latitude]",
        },
      },
    },
  },
  { timestamps: true }
);

addAccountFields(ngoSchema);

ngoSchema.virtual("phone").get(function () {
  return this.phone_number;
});
ngoSchema.virtual("phone").set(function (value) {
  this.phone_number = value;
});
ngoSchema.virtual("registrationDocumentPath").get(function () {
  return this.certification_doc;
});
ngoSchema.virtual("registrationDocumentPath").set(function (value) {
  this.certification_doc = value;
});
ngoSchema.virtual("verificationStatus").get(function () {
  return this.verification_status === "verified"
    ? "approved"
    : this.verification_status;
});
ngoSchema.virtual("verificationStatus").set(function (value) {
  this.verification_status = value === "approved" ? "verified" : value;
});

ngoSchema.pre("validate", function () {
  if (!this.organizationName) this.organizationName = this.name;
  if (this.isModified("location.coordinates")) {
    this.longitude = this.location.coordinates[0];
    this.latitude = this.location.coordinates[1];
  }
});
ngoSchema.post("init", (ngo) => {
  if (
    ngo.latitude != null &&
    ngo.longitude != null &&
    Array.isArray(ngo.location?.coordinates) &&
    ngo.location.coordinates.every((coordinate) => coordinate === 0)
  ) {
    ngo.location.coordinates = [ngo.longitude, ngo.latitude];
  }
});

setAccountJSONTransform(ngoSchema, "ngo");
ngoSchema.index({ location: "2dsphere" });

const NGO = mongoose.models.NGO || mongoose.model("NGO", ngoSchema, "ngos");

export default NGO;
