import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getUserIdFromRequestCookies } from "@/lib/auth";
import { incrementUserLevel } from "@/lib/users";

export async function POST(req: NextRequest) {
  const userId = await getUserIdFromRequestCookies(req);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as { result?: string } | null;
  if (!body || body.result !== "win") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const level = await incrementUserLevel(userId);
  return NextResponse.json({ ok: true, level });
}

