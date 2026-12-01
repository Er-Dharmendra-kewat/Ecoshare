import assert from "node:assert/strict";
import test from "node:test";
import { isAllowedClientOrigin } from "../utils/clientOrigins.js";

test("allows configured origins and this project's Vercel previews only", (t) => {
  const originalClientUrl = process.env.CLIENT_URL;
  process.env.CLIENT_URL =
    "http://localhost:5173,https://ecoshare-frontend.vercel.app";

  t.after(() => {
    if (originalClientUrl === undefined) delete process.env.CLIENT_URL;
    else process.env.CLIENT_URL = originalClientUrl;
  });

  assert.equal(isAllowedClientOrigin("http://localhost:5173"), true);
  assert.equal(
    isAllowedClientOrigin("https://ecoshare-frontend.vercel.app"),
    true
  );
  assert.equal(
    isAllowedClientOrigin(
      "https://ecoshare-frontend-pj0vzicbf-er-dharmendra-kewats-projects.vercel.app"
    ),
    true
  );
  assert.equal(
    isAllowedClientOrigin("https://another-project.vercel.app"),
    false
  );
  assert.equal(
    isAllowedClientOrigin(
      "https://ecoshare-frontend-pj0vzicbf-other-team.vercel.app"
    ),
    false
  );
});
