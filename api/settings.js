/*
 * Paanification — Settings API (Vercel serverless function + MongoDB)
 * -----------------------------------------------------------------
 *  GET  /api/settings   → public. Returns the current site settings.
 *  POST /api/settings   → admin only. Requires header  x-admin-secret: <ADMIN_SECRET>
 *                         Body: JSON with any of the fields below. Upserts them.
 *
 * Environment variables (set these in Vercel → Settings → Environment Variables):
 *   MONGODB_URI   (required)  mongodb+srv://user:pass@cluster.xxxx.mongodb.net/?retryWrites=true&w=majority
 *   ADMIN_SECRET  (required)  any strong secret you choose — needed to publish changes
 *   MONGODB_DB    (optional)  database name, defaults to "paanification"
 *
 * The settings live in one document: collection "settings", _id "site".
 */
const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "paanification";
const ADMIN_SECRET = process.env.ADMIN_SECRET;

// Only these keys are ever stored or returned.
const FIELDS = [
  "instagramReelUrl", "instagramProfile",
  "facebookPageUrl", "facebookPostUrl",
  "amazonUrl", "flipkartUrl",
  "whatsapp", "phone", "email"
];

// Reuse the Mongo connection across warm invocations.
let cached = global._paaniMongo;
if (!cached) cached = global._paaniMongo = { promise: null };

async function getDb() {
  if (!uri) throw new Error("MONGODB_URI is not set");
  if (!cached.promise) {
    cached.promise = MongoClient.connect(uri, { maxPoolSize: 5 });
  }
  const client = await cached.promise;
  return client.db(dbName);
}

function pick(obj) {
  const out = {};
  if (obj && typeof obj === "object") {
    for (const f of FIELDS) {
      if (typeof obj[f] === "string") out[f] = obj[f].slice(0, 500);
    }
  }
  return out;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json");

  try {
    if (req.method === "GET") {
      const db = await getDb();
      const doc = await db.collection("settings").findOne({ _id: "site" });
      return res.status(200).json(doc ? pick(doc) : {});
    }

    if (req.method === "POST") {
      if (!ADMIN_SECRET) {
        return res.status(500).json({ error: "ADMIN_SECRET is not configured on the server." });
      }
      const provided = req.headers["x-admin-secret"];
      if (!provided || provided !== ADMIN_SECRET) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      let body = req.body;
      if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
      const update = pick(body);
      if (Object.keys(update).length === 0) {
        return res.status(400).json({ error: "No valid fields provided." });
      }
      update.updatedAt = new Date();

      const db = await getDb();
      await db.collection("settings").updateOne(
        { _id: "site" },
        { $set: update },
        { upsert: true }
      );
      return res.status(200).json({ ok: true, saved: Object.keys(update).filter(k => k !== "updatedAt") });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: "Server error", detail: String((err && err.message) || err) });
  }
};
