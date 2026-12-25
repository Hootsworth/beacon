import { createHash, randomBytes } from "node:crypto";
import {
  get,
  put,
  head,
  del,
  BlobNotFoundError,
  BlobPreconditionFailedError,
} from "@vercel/blob";

const pathFor = (code) =>
  "saves/" + createHash("sha256").update(code).digest("hex") + ".json";
const validGame = (g) =>
  g &&
  ["Career", "Endless", "Roguelike"].includes(g.mode) &&
  Array.isArray(g.heroes) &&
  g.heroes.length === 16 &&
  g.heroes.every(
    (h, i) =>
      h?.id === i &&
      Array.isArray(h.stats) &&
      h.stats.length === 5 &&
      h.stats.every(Number.isFinite),
  ) &&
  Array.isArray(g.line) &&
  g.line.length === 8 &&
  new Set(g.line).size === 8 &&
  g.line.every((i) => Number.isInteger(i) && i >= 0 && i < 16) &&
  ["calls", "results", "owned", "log", "trust", "boost", "choices"].every((k) =>
    Array.isArray(g[k]),
  ) &&
  g.ops &&
  g.agency &&
  Number.isFinite(g.clock);

export default async function saves(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const fail = (status, error) => res.status(status).json({ error });
  const method = req.method;
  const enabled = !!process.env.BLOB_READ_WRITE_TOKEN;
  if (method === "GET" && !req.headers.authorization)
    return res.json({ enabled, version: 1 });
  if (!enabled) return fail(503, "Cloud storage is offline.");
  if (!["GET", "PUT", "POST", "DELETE"].includes(method))
    return fail(405, "Unsupported method.");
  if (
    req.headers["sec-fetch-site"] &&
    req.headers["sec-fetch-site"] !== "same-origin"
  )
    return fail(403, "Open Beacon to sync.");
  const code =
    method === "POST"
      ? randomBytes(24).toString("base64url")
      : /^Bearer ([A-Za-z0-9_-]{32})$/.exec(
          req.headers.authorization ?? "",
        )?.[1];
  if (!code) return fail(401, "Enter a valid recovery code.");
  const path = pathFor(code);
  try {
    if (method === "DELETE") {
      await del(path);
      return res.json({ deleted: true });
    }
    // Read the storage API's write validator before checking the game revision.
    // A concurrent write during either read must invalidate the upload.
    const etag = method === "PUT" ? (await head(path)).etag : undefined;
    if (method === "PUT" && !etag)
      return fail(503, "Save validator unavailable.");
    let current;
    if (method !== "POST") {
      current = await get(path, { access: "private", useCache: false });
      if (!current) return fail(404, "Recovery code not found.");
      const saved = await new Response(current.stream).json();
      if (method === "GET") return res.json(saved);
      if (saved.revision !== req.body?.base)
        return fail(409, "Newer revision found. Sync again to compare.");
    }
    if (!req.headers["content-type"]?.startsWith("application/json"))
      return fail(415, "Expected JSON.");
    const s = req.body;
    if (
      !s ||
      s.version !== 1 ||
      !validGame(s.career) ||
      s.career.mode !== "Career" ||
      (s.run !== null && !validGame(s.run)) ||
      !Number.isFinite(s.best) ||
      !Number.isFinite(s.time) ||
      !/^[a-f0-9-]{36}$/.test(s.revision)
    )
      return fail(400, "Invalid Beacon save.");
    const body = JSON.stringify({
      version: 1,
      career: s.career,
      run: s.run,
      revision: s.revision,
      base: s.revision,
      owner: "",
      best: s.best,
      time: s.time,
    });
    if (Buffer.byteLength(body) > 512 * 1024)
      return fail(413, "Save too large. Local progress is safe.");
    await put(path, body, {
      access: "private",
      addRandomSuffix: false,
      contentType: "application/json",
      ...(current ? { ifMatch: etag, allowOverwrite: true } : {}),
    });
    return res
      .status(current ? 200 : 201)
      .json(current ? { updated: true } : { code });
  } catch (e) {
    if (e instanceof BlobNotFoundError)
      return fail(404, "Recovery code not found.");
    if (e instanceof BlobPreconditionFailedError)
      return fail(409, "Cloud progress changed. Sync again to compare.");
    return fail(
      503,
      "Could not access cloud storage. Your local progress is safe.",
    );
  }
}
