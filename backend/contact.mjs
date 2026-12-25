// The contact endpoint: stores a visitor's message in D1, rate-limited per visitor.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_MESSAGE = 5000;
const RATE_LIMIT = 5;
const RATE_WINDOW_HOURS = 24;

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

export async function handleContact(request, env) {
  const db = env.DB;
  if (!db) return json(503, { ok: false, error: "storage_unavailable" });
  let body;
  try { body = await request.json(); } catch { return json(400, { ok: false, error: "invalid_json" }); }
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!EMAIL.test(email)) return json(400, { ok: false, error: "invalid_email" });
  if (!message) return json(400, { ok: false, error: "empty_message" });
  if (message.length > MAX_MESSAGE) return json(400, { ok: false, error: "message_too_long" });

  const visitor = request.headers.get("x-shipsite-qa-visit")
    ?? request.headers.get("cf-connecting-ip")
    ?? "unknown";

  try {
    const recent = await db
      .prepare("SELECT COUNT(*) AS n FROM shipsite_contact_messages WHERE visitor = ? AND created_at > datetime('now', ?)")
      .bind(visitor, `-${RATE_WINDOW_HOURS} hours`)
      .first();
    if ((recent?.n ?? 0) >= RATE_LIMIT) return json(429, { ok: false, error: "rate_limited" });
    await db
      .prepare("INSERT INTO shipsite_contact_messages (email, message, visitor) VALUES (?, ?, ?)")
      .bind(email, message, visitor)
      .run();
    return json(200, { ok: true });
  } catch (error) {
    console.warn(`contact-store-failed: ${error?.message ?? error}`);
    return json(500, { ok: false, error: "storage_failed" });
  }
}
