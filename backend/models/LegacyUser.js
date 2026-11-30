import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    passwordChangedAt: { type: Date, select: false },
    role: { type: String, enum: ["donor", "ngo", "admin"], required: true },
    phone: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: { type: [Number], default: [0, 0] },
    },
    isVerified: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    emailVerificationTokenHash: { type: String, select: false },
    emailVerificationExpiresAt: { type: Date, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
    organizationName: { type: String, trim: true },
    registrationNumber: { type: String, trim: true },
    description: { type: String, trim: true },
    registrationDocumentPath: { type: String, select: false },
    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
    },
    rejectionReason: { type: String, trim: true },
    donorType: {
      type: String,
      enum: ["individual", "hotel", "event organizer", "other"],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, result) => {
        delete result.password;
        delete result.passwordChangedAt;
        delete result.emailVerificationTokenHash;
        delete result.emailVerificationExpiresAt;
        delete result.passwordResetTokenHash;
        delete result.passwordResetExpiresAt;
        delete result.registrationDocumentPath;
        delete result.__v;
        return result;
      },
    },
  }
);

userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});
userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const LegacyUser =
  mongoose.models.LegacyUser ||
  mongoose.model("LegacyUser", userSchema, "users");

export default LegacyUser;
