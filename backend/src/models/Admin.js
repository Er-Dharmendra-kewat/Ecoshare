import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password_hash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['Super Admin', 'Moderator', 'Verifier'],
      default: 'Verifier',
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Admin || mongoose.model('Admin', adminSchema);
