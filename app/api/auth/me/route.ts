import { NextResponse } from "next/server";
import { getUserIdFromRequestCookies } from "@/lib/auth";
import { findUserById } from "@/lib/users";
import type { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const userId = await getUserIdFromRequestCookies(req);
  if (!userId) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const user = await findUserById(userId);
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  return NextResponse.json({
    user: { email: user.email, level: user.level },
  });
}

