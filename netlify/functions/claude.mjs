// /api/claude — server-side proxy to the Anthropic API for the Meeting Planner.
// GET  -> {ok:true} when an API key is configured (the page uses this to switch AI features on)
// POST -> {prompt, image?:{media_type,data}} -> {text}
// Set ANTHROPIC_API_KEY (and optionally ANTHROPIC_MODEL) in Netlify: Project configuration > Environment variables.

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export default async (req) => {
  const key = Netlify.env.get("ANTHROPIC_API_KEY");
  if (req.method === "GET") return json({ ok: !!key });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!key) return json({ error: "ANTHROPIC_API_KEY is not set" }, 401);

  let body;
  try { body = await req.json(); } catch { return json({ error: "Bad JSON" }, 400); }
  const prompt = typeof body?.prompt === "string" ? body.prompt.slice(0, 20000) : "";
  if (!prompt) return json({ error: "Missing prompt" }, 400);

  const content = [];
  const img = body.image;
  if (img && typeof img.data === "string" && /^image\/(jpeg|png|webp|gif)$/.test(img.media_type || "")) {
    if (img.data.length > 7_000_000) return json({ error: "Image too large" }, 413);
    content.push({ type: "image", source: { type: "base64", media_type: img.media_type, data: img.data } });
  }
  content.push({ type: "text", text: prompt });

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: Netlify.env.get("ANTHROPIC_MODEL") || "claude-sonnet-5-5",
      max_tokens: 4000,
      messages: [{ role: "user", content }],
    }),
  });

  const j = await r.json().catch(() => ({}));
  if (!r.ok) return json({ error: j?.error?.message || `Anthropic API error ${r.status}` }, r.status === 429 ? 429 : 502);
  const text = (j.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
  return json({ text });
};

export const config = { path: "/api/claude" };
