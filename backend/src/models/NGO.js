import mongoose from 'mongoose';

const ngoSchema = new mongoose.Schema(
  {
    organizationName: { type: String, required: true, trim: true },
    contactPerson: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String },
    registrationNumber: { type: String, required: true },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    isVerified: { type: Boolean, default: false },
    verificationDocuments: [{ type: String }],
    role: { type: String, default: 'ngo' },
  },
  { timestamps: true }
);

export default mongoose.models.NGO || mongoose.model('NGO', ngoSchema);
