import mongoose from 'mongoose';

const pickupSchema = new mongoose.Schema(
  {
    donation: { type: mongoose.Schema.Types.ObjectId, ref: 'Donation', required: true },
    ngo: { type: mongoose.Schema.Types.ObjectId, ref: 'NGO', required: true },
    scheduledTime: { type: Date, required: true },
    completedTime: { type: Date },
    status: {
      type: String,
      enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    pickupNotes: { type: String },
    proofImages: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.models.Pickup || mongoose.model('Pickup', pickupSchema);
