import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import Donor from "../models/Donor.js";
import LegacyUser from "../models/LegacyUser.js";
import NGO from "../models/NGO.js";

const modelsByRole = {
  admin: Admin,
  donor: Donor,
  ngo: NGO,
};
const allModels = [...Object.values(modelsByRole), LegacyUser];

const selectAccountFields = (query, Model, fields = "") => {
  let selection = fields;
  if (Model === NGO && selection.includes("+registrationDocumentPath")) {
    selection = selection
      .replace("+registrationDocumentPath", "")
      .concat(" +certification_doc");
  }
  if (selection.trim()) query.select(selection);
  if (Model === LegacyUser) {
    if (fields.includes("+password_hash") || fields.includes("+password")) {
      query.select("+password");
    }
    if (fields.includes("+certification_doc")) {
      query.select("+registrationDocumentPath");
    }
  }
  return query;
};

export const getAccountRole = (account) => {
  const modelName = account?.constructor?.modelName;
  if (modelName === "Admin") return "admin";
  if (modelName === "Donor") return "donor";
  if (modelName === "NGO") return "ngo";
  if (modelName === "LegacyUser") return account.role;
  return ["admin", "donor", "ngo"].includes(account?.role)
    ? account.role
    : null;
};

export const serializeAccount = (account) => ({
  ...account.toJSON(),
  role: getAccountRole(account),
});

export const getAccountModel = (role) => modelsByRole[role] || null;

export const findAccountsByEmail = async (email, select = "+password_hash") =>
  (
    await Promise.all(
      allModels.map((Model) =>
        selectAccountFields(
          Model.findOne({ email: email.trim().toLowerCase() }),
          Model,
          select
        )
      )
    )
  ).filter(Boolean);

export const findAccountsByQuery = async (query, select = "") =>
  (
    await Promise.all(
      allModels.map((Model) =>
        selectAccountFields(Model.findOne(query), Model, select)
      )
    )
  ).filter(Boolean);

export const findAccountById = async (id, role, select = "") => {
  if (role) {
    const Model = getAccountModel(role);
    if (!Model) return null;
    const account = await selectAccountFields(Model.findById(id), Model, select);
    if (account) return account;
    return selectAccountFields(LegacyUser.findOne({ _id: id, role }), LegacyUser, select);
  }

  const matches = (
    await Promise.all(
      allModels.map((Model) =>
        selectAccountFields(Model.findById(id), Model, select)
      )
    )
  ).filter(Boolean);

  if (matches.length > 1) {
    throw new Error("Account ID exists in more than one role collection.");
  }
  return matches[0] || null;
};

export const listAccounts = async (role) => {
  const models = role
    ? [getAccountModel(role), LegacyUser].filter(Boolean)
    : allModels;
  const groups = await Promise.all(
    models.map((Model) =>
      Model.find(role && Model === LegacyUser ? { role } : {})
        .sort({ createdAt: -1 })
    )
  );
  return groups
    .flat()
    .sort((left, right) => right.createdAt - left.createdAt);
};

export const countAccounts = async (role) => {
  const Model = getAccountModel(role);
  if (!Model) return 0;
  const [count, legacyCount] = await Promise.all([
    Model.countDocuments(),
    LegacyUser.countDocuments({ role }),
  ]);
  return count + legacyCount;
};

export const createAccount = async (role, data) => {
  const Model = getAccountModel(role);
  if (!Model) throw new Error(`Unsupported account role: ${role}`);

  const { password, ...accountData } = data;
  const password_hash = await bcrypt.hash(password, 12);
  return Model.create({ ...accountData, password_hash });
};

export const hashPassword = (password) => bcrypt.hash(password, 12);
