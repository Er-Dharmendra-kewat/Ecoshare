import mongoose from "mongoose";
import {
  addAccountFields,
  setAccountJSONTransform,
} from "./accountSchema.js";

const donorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    phone: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    profile_image: { type: String, default: "" },
    donorType: {
      type: String,
      enum: ["individual", "hotel", "event organizer", "other"],
      default: "individual",
    },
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

addAccountFields(donorSchema);
setAccountJSONTransform(donorSchema, "donor");
donorSchema.index({ location: "2dsphere" });

const Donor =
  mongoose.models.Donor || mongoose.model("Donor", donorSchema, "donors");

export default Donor;
