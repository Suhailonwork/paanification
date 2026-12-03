/*
 * Paanification — Admin login check (Vercel serverless function).
 * POST /api/auth  with header  x-admin-secret: <password>
 *   → 200 {ok:true}   when it matches the ADMIN_SECRET environment variable
 *   → 401 {ok:false}  when it does not
 * The password lives only in the server env (ADMIN_SECRET), never in the page.
 */
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const ADMIN_SECRET = process.env.ADMIN_SECRET;
  if (!ADMIN_SECRET) {
    return res.status(500).json({ ok: false, error: "ADMIN_SECRET is not configured on the server." });
  }

  const provided = req.headers["x-admin-secret"];
  if (typeof provided === "string" && provided.length > 0 && provided === ADMIN_SECRET) {
    return res.status(200).json({ ok: true });
  }
  return res.status(401).json({ ok: false });
};
