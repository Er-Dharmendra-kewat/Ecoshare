import mongoose from 'mongoose';

const donorSchema = new mongoose.Schema(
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
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    profile_image: {
      type: String,
      default: '',
    },
    password_hash: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Donor || mongoose.model('Donor', donorSchema);
