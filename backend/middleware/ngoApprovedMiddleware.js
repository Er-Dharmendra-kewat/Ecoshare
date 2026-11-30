/**
 * Ensure an NGO account has been approved by an admin before using NGO features
 * (such as claiming donations or using the AI assistant in later stages).
 */
export const requireApprovedNgo = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  if (req.user.role === "ngo" && req.user.verificationStatus !== "approved") {
    const statusMessage =
      req.user.verificationStatus === "rejected"
        ? "Your NGO application was rejected. Contact support or an administrator."
        : "Your NGO account is pending admin approval. You can use NGO features once approved.";

    return res.status(403).json({
      success: false,
      message: statusMessage,
      verificationStatus: req.user.verificationStatus,
    });
  }

  next();
};
