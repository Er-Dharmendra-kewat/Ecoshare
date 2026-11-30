import bcrypt from "bcryptjs";

export const addAccountFields = (schema) => {
  schema.add({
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
      select: false,
    },
    passwordChangedAt: { type: Date, select: false },
    isVerified: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    emailVerificationTokenHash: { type: String, select: false },
    emailVerificationExpiresAt: { type: Date, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
  });

  schema.methods.comparePassword = function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password_hash);
  };
};

export const setAccountJSONTransform = (schema, role) => {
  schema.set("toJSON", {
    virtuals: true,
    transform: (doc, result) => {
      result.role = role;
      if (role === "admin") result.adminRole = doc.get("role");
      if (role === "ngo" && !result.organizationName) {
        result.organizationName = result.name;
      }
      delete result.password_hash;
      delete result.password;
      delete result.passwordChangedAt;
      delete result.emailVerificationTokenHash;
      delete result.emailVerificationExpiresAt;
      delete result.passwordResetTokenHash;
      delete result.passwordResetExpiresAt;
      delete result.registrationDocumentPath;
      delete result.certification_doc;
      delete result.__v;
      return result;
    },
  });
};
