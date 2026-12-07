import { headers } from "next/headers";
import { names, receiverOf, nameForIp, takenNames, claim } from "@/lib/santa";

export const dynamic = "force-dynamic";

async function getIp() {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0].trim() ||
    h.get("x-real-ip") ||
    "unknown"
  );
}

// Current state for this IP
export async function GET() {
  const ip = await getIp();
  const mine = await nameForIp(ip);
  if (mine) return Response.json({ name: mine, receiver: receiverOf(mine) });
  const taken = await takenNames();
  return Response.json({ available: names.filter((n) => !taken.includes(n)) });
}

// Draw
export async function POST(req) {
  const ip = await getIp();
  const { name } = await req.json().catch(() => ({}));
  if (!names.includes(name)) {
    return Response.json({ error: "Άγνωστο όνομα." }, { status: 400 });
  }
  const res = await claim(ip, name);
  if (!res.ok) return Response.json({ error: res.error }, { status: 409 });
  return Response.json({ name: res.name, receiver: receiverOf(res.name) });
}
