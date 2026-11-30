import mongoose from "mongoose";

/**
 * Donation model — the core entity of EcoShare AI.
 *
 * Status flow:
 *   available  → claimed (NGO claims it)
 *   claimed    → collected (NGO marks pickup done)
 *   available  → expired  (cron job or admin marks expired food)
 */
const donationSchema = new mongoose.Schema(
  {
    // The donor who created this donation
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Donor",
      required: [true, "Donor reference is required"],
      index: true,
    },

    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [120, "Title cannot exceed 120 characters"],
    },

    // Top-level category — drives filters and AI analysis in later stages
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["food", "clothes", "books", "furniture", "electronics", "other"],
    },

    // More specific item type within the category (e.g. "rice" under "food")
    itemType: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
      default: "",
    },

    quantity: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    estimatedMeals: {
      type: Number,
      min: 0,
      max: 10000,
      default: null,
    },

    // Only relevant for food — set via AI OCR in Stage 3
    expiryDate: {
      type: Date,
      default: null,
    },

    imageUrl: {
      type: String,
      default: "",
    },

    pickupAddress: {
      type: String,
      trim: true,
      required: [true, "Pickup address is required"],
      maxlength: [300, "Pickup address is too long"],
    },

    // GeoJSON Point for distance queries and Maps (Stage 4+)
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0],
      },
    },

    status: {
      type: String,
      enum: ["available", "claimed", "collected", "expired"],
      default: "available",
      index: true,
    },

    // Filled in when an NGO claims the donation
    claimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NGO",
      default: null,
    },
    claimedAt: {
      type: Date,
      default: null,
    },
    collectedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // adds createdAt + updatedAt automatically
  }
);

// Geospatial index for $near queries in Stage 4 (NGO finds donations nearby)
donationSchema.index({ location: "2dsphere" });

// Compound index to speed up "my donations" queries
donationSchema.index({ donor: 1, status: 1 });

const Donation =
  mongoose.models.Donation ||
  mongoose.model("Donation", donationSchema, "donations");

export default Donation;
