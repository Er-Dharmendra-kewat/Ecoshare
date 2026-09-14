import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema(
  {
    donor: { type: mongoose.Schema.Types.ObjectId, ref: 'Donor', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    category: { type: String, enum: ['prepared_food', 'packaged_groceries', 'fresh_produce', 'other'], default: 'prepared_food' },
    quantity: { type: String, required: true },
    expiryDate: { type: Date },
    images: [{ type: String }],
    location: {
      address: String,
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    status: {
      type: String,
      enum: ['available', 'claimed', 'in_transit', 'completed', 'cancelled'],
      default: 'available',
    },
    claimedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'NGO' },
    aiAnalysis: {
      freshnessScore: Number,
      detectedItems: [String],
      ocrExtractedDate: String,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Donation || mongoose.model('Donation', donationSchema);
