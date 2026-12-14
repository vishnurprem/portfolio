/**
 * Minimal Upstash Redis client over its REST API (no SDK needed).
 *
 * Environment (added by Vercel when the Upstash database is connected to the project):
 *   KV_REST_API_URL + KV_REST_API_TOKEN, or
 *   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 */

type Command = (string | number)[];

function config() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

export const redisConfigured = () => config() !== null;

/** Runs several commands in one round trip and returns each result in order. */
export async function redis(...commands: Command[]): Promise<unknown[]> {
  const c = config();
  if (!c) throw new Error("redis: not configured");
  const res = await fetch(`${c.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`redis: ${res.status} ${await res.text().catch(() => "")}`);
  const out = (await res.json()) as { result?: unknown; error?: string }[];
  return out.map((r) => {
    if (r.error) throw new Error(`redis: ${r.error}`);
    return r.result;
  });
}
