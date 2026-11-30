import test from "node:test";
import assert from "node:assert/strict";
import { readFile, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import app from "../app.js";
import {
  resolveAdminUploadPath,
  removeStoredUpload,
  storeUpload,
} from "../services/uploadStorageService.js";

const uploadsDirectory = fileURLToPath(new URL("../uploads/", import.meta.url));

test("stores uploads locally and removes them", async () => {
  const folder = `test/${randomUUID()}`;
  let uploaded;
  let privateUpload;
  let server;

  try {
    uploaded = await storeUpload(Buffer.from("local image"), {
      folder,
      mimetype: "image/png",
    });

    assert.deepEqual(Object.keys(uploaded), ["path"]);
    assert.match(uploaded.path, new RegExp(`^/uploads/${folder}/.+\\.png$`));

    const filePath = resolve(
      uploadsDirectory,
      uploaded.path.slice("/uploads/".length)
    );
    assert.equal(await readFile(filePath, "utf8"), "local image");

    privateUpload = await storeUpload(Buffer.from("private document"), {
      folder: `private/${folder}`,
      mimetype: "application/pdf",
    });
    const privateFilePath = resolveAdminUploadPath(privateUpload.path);
    assert.equal(await readFile(privateFilePath, "utf8"), "private document");
    assert.throws(() => resolveAdminUploadPath("/uploads/../../outside.pdf"));

    server = createServer(app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const origin = `http://127.0.0.1:${server.address().port}`;

    const publicResponse = await fetch(`${origin}${uploaded.path}`);
    assert.equal(publicResponse.status, 200);
    assert.equal(
      publicResponse.headers.get("cross-origin-resource-policy"),
      "cross-origin"
    );
    assert.equal(await publicResponse.text(), "local image");

    const privateResponse = await fetch(`${origin}${privateUpload.path}`);
    assert.equal(privateResponse.status, 404);
    await privateResponse.text();

    await removeStoredUpload(uploaded);
    await assert.rejects(readFile(filePath), { code: "ENOENT" });
  } finally {
    if (server?.listening) {
      await new Promise((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve()))
      );
    }
    if (uploaded) await removeStoredUpload(uploaded);
    if (privateUpload) await removeStoredUpload(privateUpload);
    await rm(resolve(uploadsDirectory, folder), { recursive: true, force: true });
  }
});
