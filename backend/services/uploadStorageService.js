import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const uploadsDirectory = resolve(
  fileURLToPath(new URL("../uploads/", import.meta.url))
);
const extensionsByMimeType = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};

export const storeUpload = async (buffer, { folder, mimetype }) => {
  const extension = extensionsByMimeType[mimetype] || "";
  const relativePath = `${folder}/${randomUUID()}${extension}`;
  const absolutePath = resolve(uploadsDirectory, relativePath);
  if (!absolutePath.startsWith(`${uploadsDirectory}${sep}`)) {
    throw new Error("Invalid upload destination.");
  }

  await mkdir(resolve(absolutePath, ".."), { recursive: true });
  await writeFile(absolutePath, buffer, { flag: "wx" });
  return { path: `/uploads/${relativePath}` };
};

export const removeStoredUpload = async ({ path } = {}) => {
  if (!path?.startsWith("/uploads/")) return;
  const relativePath = path.slice("/uploads/".length);
  const absolutePath = resolve(uploadsDirectory, relativePath);
  if (!absolutePath.startsWith(`${uploadsDirectory}${sep}`)) {
    throw new Error("Invalid upload path.");
  }
  await rm(absolutePath, { force: true });
};

export const resolvePrivateUploadPath = (path) => {
  if (!path?.startsWith("/uploads/private/")) {
    throw new Error("Invalid private upload path.");
  }
  const absolutePath = resolve(uploadsDirectory, path.slice("/uploads/".length));
  if (!absolutePath.startsWith(`${uploadsDirectory}${sep}`)) {
    throw new Error("Invalid private upload path.");
  }
  return absolutePath;
};

export const resolveAdminUploadPath = (path) => {
  if (!path?.startsWith("/uploads/")) {
    throw new Error("Invalid upload path.");
  }
  const absolutePath = resolve(uploadsDirectory, path.slice("/uploads/".length));
  if (!absolutePath.startsWith(`${uploadsDirectory}${sep}`)) {
    throw new Error("Invalid upload path.");
  }
  return absolutePath;
};
