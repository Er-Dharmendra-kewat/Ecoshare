import { createHash, randomBytes } from "node:crypto";
import {
  createAccount,
  findAccountById,
  findAccountsByEmail,
  findAccountsByQuery,
  getAccountRole,
  hashPassword,
  serializeAccount,
} from "../services/accountService.js";
import {
  clearTokenCookie,
  generateToken,
  setTokenCookie,
} from "../utils/generateToken.js";
import { removeStoredUpload, storeUpload } from "../services/uploadStorageService.js";
import { sendEmail } from "../services/emailService.js";

const hashToken = (token) =>
  createHash("sha256").update(token).digest("hex");

const createActionUrl = (page, token) => {
  const clientUrl = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")[0]
    .trim();
  const url = new URL(page, clientUrl);
  url.searchParams.set("token", token);
  return url.toString();
};

const getMailerError = (cause) => {
  const error = new Error(
    "Email delivery failed. For Gmail, check GMAIL_USER and GMAIL_APP_PASSWORD in backend/.env. See the backend log for the provider error.",
    { cause }
  );
  error.statusCode = 502;
  return error;
};

const removeUploadedDocument = async (uploadedDocument) => {
  if (!uploadedDocument) return;
  try {
    await removeStoredUpload(uploadedDocument);
  } catch (error) {
    console.error("Could not clean up an NGO registration document:", error.message);
  }
};

export const register = async (req, res, next) => {
  let uploadedDocument;
  let createdUser;

  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      address,
      location,
      donorType,
      organizationName,
      registrationNumber,
      description,
    } = req.body;

    if (role === "ngo" && !req.file) {
      return res.status(400).json({
        success: false,
        message: "Upload your NGO registration document (PDF, JPEG, or PNG).",
      });
    }
    if (role !== "ngo" && req.file) {
      return res.status(400).json({
        success: false,
        message: "Only NGO registrations can include a registration document.",
      });
    }

    const existingUsers = await findAccountsByEmail(email, "");
    if (existingUsers.length) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    if (req.file) {
      uploadedDocument = await storeUpload(req.file.buffer, {
        folder: "private/ngo-documents",
        mimetype: req.file.mimetype,
      });
    }

    const userData = {
      name,
      email,
      password,
      phone: phone || "",
      address: address || "",
      location: {
        type: "Point",
        coordinates: location?.coordinates || [0, 0],
      },
      isActive: true,
      isVerified: true,
    };

    if (role === "donor") {
      userData.donorType = donorType || "individual";
    } else {
      userData.organizationName = organizationName;
      userData.registrationNumber = registrationNumber;
      userData.description = description || "";
      userData.registrationDocumentPath = uploadedDocument.path;
      userData.verification_status = "pending";
    }

    if (role === "ngo") {
      userData.phone_number = userData.phone;
      delete userData.phone;
      userData.certification_doc = userData.registrationDocumentPath;
      delete userData.registrationDocumentPath;
    }

    createdUser = await createAccount(role, userData);

    return res.status(201).json({
      success: true,
      message:
        role === "ngo"
          ? "Registration received. An admin must approve your NGO before you can browse donations."
          : "Registration successful. You can now sign in.",
      user: serializeAccount(createdUser),
    });
  } catch (error) {
    if (!createdUser) {
      await removeUploadedDocument(uploadedDocument);
    }
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const accounts = await findAccountsByEmail(email);
    const matchingAccounts = [];
    for (const account of accounts) {
      if (await account.comparePassword(password)) matchingAccounts.push(account);
    }

    if (matchingAccounts.length !== 1) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }
    const user = matchingAccounts[0];
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked by an administrator.",
      });
    }
    setTokenCookie(res, generateToken(user), req.get?.("origin"));

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: serializeAccount(user),
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) =>
  res.status(200).json({ success: true, user: req.user });

export const logout = async (req, res) => {
  clearTokenCookie(res, req.get?.("origin"));
  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await findAccountById(
      req.user._id,
      req.user.role,
      "+password_hash +password +passwordChangedAt"
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    if (user.constructor.modelName === "LegacyUser") {
      user.password = newPassword;
    } else {
      user.password_hash = await hashPassword(newPassword);
    }
    user.passwordChangedAt = new Date();
    await user.save();
    clearTokenCookie(res, req.get?.("origin"));

    return res.status(200).json({
      success: true,
      message: "Password changed. Please sign in again.",
    });
  } catch (error) {
    next(error);
  }
};

export const requestPasswordReset = async (req, res, next) => {
  const genericResponse = {
    success: true,
    message: "If an account exists for that email, a reset link has been sent.",
  };

  try {
    const users = await findAccountsByEmail(req.body.email, "");
    const user = users[0];
    if (!user) return res.status(200).json(genericResponse);

    const token = randomBytes(32).toString("hex");
    user.passwordResetTokenHash = hashToken(token);
    user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const resetUrl = createActionUrl("/reset-password", token);
    try {
      await sendEmail({
        to: user.email,
        subject: "Reset your EcoShare AI password",
        text: `Reset your password within one hour: ${resetUrl}`,
        html: `<p>Reset your password within one hour:</p><p><a href="${resetUrl}">Reset password</a></p>`,
      });
    } catch (error) {
      user.passwordResetTokenHash = undefined;
      user.passwordResetExpiresAt = undefined;
      await user.save();
      throw error.statusCode ? error : getMailerError(error);
    }

    return res.status(200).json(genericResponse);
  } catch (error) {
    next(error);
  }
};

export const resendVerification = async (req, res, next) => {
  const genericResponse = {
    success: true,
    message: "If the account needs verification, a new link has been sent.",
  };

  try {
    const users = await findAccountsByEmail(req.body.email, "");
    const user = users[0];
    if (!user || user.isVerified) {
      return res.status(200).json(genericResponse);
    }

    const token = randomBytes(32).toString("hex");
    user.emailVerificationTokenHash = hashToken(token);
    user.emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    const verificationUrl = createActionUrl("/verify-email", token);
    try {
      await sendEmail({
        to: user.email,
        subject: "Verify your EcoShare AI email",
        text: `Verify your email within 24 hours: ${verificationUrl}`,
        html: `<p>Verify your EcoShare AI email within 24 hours:</p><p><a href="${verificationUrl}">Verify email</a></p>`,
      });
    } catch (error) {
      user.emailVerificationTokenHash = undefined;
      user.emailVerificationExpiresAt = undefined;
      await user.save();
      throw error.statusCode ? error : getMailerError(error);
    }

    return res.status(200).json(genericResponse);
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const users = await findAccountsByQuery({
      passwordResetTokenHash: hashToken(req.params.token),
      passwordResetExpiresAt: { $gt: new Date() },
    }, "+passwordResetTokenHash +passwordResetExpiresAt");
    const user = users[0];

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "This reset link is invalid or has expired. Request a new one.",
      });
    }

    if (user.constructor.modelName === "LegacyUser") {
      user.password = req.body.password;
    } else {
      user.password_hash = await hashPassword(req.body.password);
    }
    user.passwordChangedAt = new Date();
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpiresAt = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. You can now sign in.",
    });
  } catch (error) {
    next(error);
  }
};
