import NGO from "../models/NGO.js";
import LegacyUser from "../models/LegacyUser.js";
import Donation from "../models/Donation.js";
import { expireFoodDonations } from "../utils/expireDonations.js";
import {
  countAccounts,
  findAccountById,
  getAccountRole,
  listAccounts,
  serializeAccount,
} from "../services/accountService.js";
import {
  removeStoredUpload,
  resolveAdminUploadPath,
} from "../services/uploadStorageService.js";
import { disconnectUser, notifyUser } from "../services/realtimeService.js";

/**
 * @desc    List all users (optionally filter by role)
 * @route   GET /api/admin/users
 * @access  Private (Admin only)
 */
export const getUsers = async (req, res, next) => {
  try {
    const role =
      ["donor", "ngo", "admin"].includes(req.query.role) ? req.query.role : null;
    const users = (await listAccounts(role)).map(serializeAccount);

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    List all NGOs waiting for admin approval
 * @route   GET /api/admin/ngos/pending
 * @access  Private (Admin only)
 */
export const getPendingNgos = async (_req, res, next) => {
  try {
    const [ngos, legacyNgos] = await Promise.all([
      NGO.find({ verification_status: "pending" }).select("+certification_doc"),
      LegacyUser.find({ role: "ngo", verificationStatus: "pending" }).select(
        "+registrationDocumentPath"
      ),
    ]);
    const pendingNgos = [...ngos, ...legacyNgos].sort(
      (left, right) => right.createdAt - left.createdAt
    );

    return res.status(200).json({
      success: true,
      count: pendingNgos.length,
      ngos: pendingNgos.map((ngo) => ({
        ...serializeAccount(ngo),
        registrationDocumentUrl:
          ngo.certification_doc || ngo.registrationDocumentPath
            ? `/api/admin/ngos/${ngo.id}/document`
            : null,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const getNgoRegistrationDocument = async (req, res, next) => {
  try {
    const ngo = await findAccountById(
      req.params.id,
      "ngo",
      "+certification_doc +registrationDocumentPath"
    );

    if (!ngo) {
      return res.status(404).json({ success: false, message: "NGO not found." });
    }

    const documentPath = ngo.certification_doc || ngo.registrationDocumentPath;
    if (!documentPath) {
      return res.status(404).json({
        success: false,
        message: "No registration document was uploaded.",
      });
    }

    return res.sendFile(resolveAdminUploadPath(documentPath), (error) => {
      if (error) next(error);
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve a pending (or rejected) NGO account
 * @route   PUT /api/admin/ngos/:id/approve
 * @access  Private (Admin only)
 */
export const approveNgo = async (req, res, next) => {
  try {
    const ngo = await findAccountById(req.params.id, "ngo");
    if (!ngo) {
      return res.status(404).json({
        success: false,
        message: "NGO account not found.",
      });
    }

    ngo.verificationStatus = "approved";
    ngo.rejectionReason = "";
    await ngo.save();
    notifyUser(ngo._id, {
      type: "ngo_approved",
      title: "NGO account approved",
      message: "Your NGO account has been approved. You can now browse donations.",
    });

    const serializedNgo = serializeAccount(ngo);
    return res.status(200).json({
      success: true,
      message: `${ngo.organizationName || ngo.name} has been approved.`,
      ngo: serializedNgo,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reject an NGO account
 * @route   PUT /api/admin/ngos/:id/reject
 * @access  Private (Admin only)
 */
export const rejectNgo = async (req, res, next) => {
  try {
    const ngo = await findAccountById(req.params.id, "ngo");
    if (!ngo) {
      return res.status(404).json({
        success: false,
        message: "NGO account not found.",
      });
    }

    ngo.verificationStatus = "rejected";
    ngo.rejectionReason = req.body?.reason?.trim() || "";
    await ngo.save();
    notifyUser(ngo._id, {
      type: "ngo_rejected",
      title: "NGO application update",
      message: ngo.rejectionReason || "Your NGO application was rejected.",
    });

    const serializedNgo = serializeAccount(ngo);
    return res.status(200).json({
      success: true,
      message: `${ngo.organizationName || ngo.name} has been rejected.`,
      ngo: serializedNgo,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Block a user account (prevents login and API access)
 * @route   PUT /api/admin/users/:id/block
 * @access  Private (Admin only)
 */
export const blockUser = async (req, res, next) => {
  try {
    const user = await findAccountById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user._id.equals(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot block your own admin account.",
      });
    }

    if (getAccountRole(user) === "admin") {
      return res.status(400).json({
        success: false,
        message: "Admin accounts cannot be blocked here.",
      });
    }

    user.isActive = false;
    await user.save();
    disconnectUser(user._id);

    return res.status(200).json({
      success: true,
      message: `${user.name} has been blocked.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Unblock a user account
 * @route   PUT /api/admin/users/:id/unblock
 * @access  Private (Admin only)
 */
export const unblockUser = async (req, res, next) => {
  try {
    const user = await findAccountById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    user.isActive = true;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `${user.name} has been unblocked.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a user account
 * @route   DELETE /api/admin/users/:id
 * @access  Private (Admin only)
 */
export const deleteUser = async (req, res, next) => {
  try {
    const user = await findAccountById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user._id.equals(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own admin account.",
      });
    }

    if (getAccountRole(user) === "admin") {
      return res.status(400).json({
        success: false,
        message: "Admin accounts cannot be deleted through this endpoint.",
      });
    }

    if (getAccountRole(user) === "ngo") {
      const ngo =
        user.constructor.modelName === "LegacyUser"
          ? await LegacyUser.findById(user._id).select("+registrationDocumentPath")
          : await NGO.findById(user._id).select("+certification_doc");
      const documentPath = ngo?.certification_doc || ngo?.registrationDocumentPath;
      if (documentPath) {
        await removeStoredUpload({ path: documentPath });
      }
    }
    await user.deleteOne();
    disconnectUser(user._id);

    return res.status(200).json({
      success: true,
      message: `User ${user.email} has been deleted.`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Platform stats for the admin dashboard
 * @route   GET /api/admin/stats
 */
export const getStats = async (_req, res, next) => {
  try {
    await expireFoodDonations();

    const [
      totalUsers,
      donors,
      ngos,
      pendingNgos,
      available,
      claimed,
      collected,
      expired,
      mealTotals,
    ] = await Promise.all([
      Promise.all([countAccounts("donor"), countAccounts("ngo")]).then(
        ([donorCount, ngoCount]) => donorCount + ngoCount
      ),
      countAccounts("donor"),
      countAccounts("ngo"),
      Promise.all([
        NGO.countDocuments({ verification_status: "pending" }),
        LegacyUser.countDocuments({
          role: "ngo",
          verificationStatus: "pending",
        }),
      ]).then(([pendingNgos, legacyPendingNgos]) => pendingNgos + legacyPendingNgos),
      Donation.countDocuments({ status: "available" }),
      Donation.countDocuments({ status: "claimed" }),
      Donation.countDocuments({ status: "collected" }),
      Donation.countDocuments({ status: "expired" }),
      Donation.aggregate([
        { $match: { status: "collected", category: "food" } },
        { $group: { _id: null, total: { $sum: "$estimatedMeals" } } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        donors,
        ngos,
        pendingNgos,
        activeDonations: available,
        claimedDonations: claimed,
        successfulPickups: collected,
        expiredDonations: expired,
        mealsProvided: mealTotals[0]?.total || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    List every donation (admin panel)
 * @route   GET /api/admin/donations
 */
export const getAllDonationsAdmin = async (req, res, next) => {
  try {
    await expireFoodDonations();

    const { status, category, page = 1, limit = 30 } = req.query;
    const filter = {};
    if (status && ["available", "claimed", "collected", "expired"].includes(status)) {
      filter.status = status;
    }
    if (
      category &&
      ["food", "clothes", "books", "furniture", "electronics", "other"].includes(category)
    ) {
      filter.category = category;
    }

    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Page must be positive and limit must be between 1 and 100.",
      });
    }
    const skip = (pageNumber - 1) * limitNumber;
    const [donations, total] = await Promise.all([
      Donation.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .populate("donor", "name email phone")
        .populate("claimedBy", "name organizationName email phone_number"),
      Donation.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: donations.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      donations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Run expiry sweep now
 * @route   PUT /api/admin/donations/expire
 */
export const expireDonationsNow = async (_req, res, next) => {
  try {
    const expiredCount = await expireFoodDonations();
    return res.status(200).json({
      success: true,
      message: `Marked ${expiredCount} food donation(s) as expired.`,
      expiredCount,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete any donation
 * @route   DELETE /api/admin/donations/:id
 */
export const adminDeleteDonation = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ success: false, message: "Donation not found." });
    }
    if (donation.imageUrl) {
      await removeStoredUpload({ path: donation.imageUrl });
    }
    await donation.deleteOne();
    return res.status(200).json({
      success: true,
      message: "Donation deleted.",
    });
  } catch (error) {
    next(error);
  }
};
