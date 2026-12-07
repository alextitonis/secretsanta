import { createHmac } from "crypto";
import { Redis } from "@upstash/redis";
import EXAMPLE_NAMES from "@/names.json";

// Real participants come from the SANTA_NAMES env var (comma-separated),
// so they stay out of the public repo. names.json is only an example.
const NAMES = process.env.SANTA_NAMES
  ? process.env.SANTA_NAMES.split(",").map((n) => n.trim()).filter(Boolean)
  : EXAMPLE_NAMES;

export const names = NAMES;

function seed() {
  const s = process.env.SANTA_SECRET;
  if (!s) throw new Error("Missing SANTA_SECRET env var");
  return s;
}

// Order everyone by HMAC(secret, name), and each person gives to the next one.
// That makes a single cycle, so nobody draws themselves and nobody is left out.
// Only someone with SANTA_SECRET can work out the pairs.
export function receiverOf(giver) {
  const s = seed();
  const order = [...NAMES].sort((a, b) => {
    const ha = createHmac("sha256", s).update(a).digest("hex");
    const hb = createHmac("sha256", s).update(b).digest("hex");
    return ha < hb ? -1 : ha > hb ? 1 : 0;
  });
  const i = order.indexOf(giver);
  return order[(i + 1) % order.length];
}

// ---- Storage: Upstash Redis in production, memory locally ----
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;

const mem = globalThis.__santaMem || (globalThis.__santaMem = new Map());
const store = redis
  ? {
      get: (k) => redis.get(k),
      setNX: async (k, v) => (await redis.set(k, v, { nx: true })) === "OK",
      del: (k) => redis.del(k),
      mget: (keys) => redis.mget(...keys),
    }
  : {
      get: async (k) => mem.get(k) ?? null,
      setNX: async (k, v) => (mem.has(k) ? false : (mem.set(k, v), true)),
      del: async (k) => mem.delete(k),
      mget: async (keys) => keys.map((k) => mem.get(k) ?? null),
    };

const ipKey = (ip) => `santa:ip:${ip}`;
const nameKey = (n) => `santa:name:${n}`;

export async function nameForIp(ip) {
  return store.get(ipKey(ip));
}

export async function takenNames() {
  const vals = await store.mget(NAMES.map(nameKey));
  return NAMES.filter((_, i) => vals[i] !== null);
}

// Returns { ok, name } or { ok: false, error }
export async function claim(ip, name) {
  const existing = await nameForIp(ip);
  if (existing) return { ok: true, name: existing };

  if (!(await store.setNX(nameKey(name), ip))) {
    return { ok: false, error: "Αυτό το όνομα έχει ήδη τραβήξει." };
  }
  if (!(await store.setNX(ipKey(ip), name))) {
    // Two requests from the same IP at once: keep the one that got there first
    await store.del(nameKey(name));
    return { ok: true, name: await nameForIp(ip) };
  }
  return { ok: true, name };
}
