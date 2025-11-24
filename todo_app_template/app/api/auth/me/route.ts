// app/api/auth/me/route.ts
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("session")?.value;

    if (!token) {
      return NextResponse.json({ user: null,error: "No token found" });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET!);

    // @ts-ignore
    const userId = payload.userId;

    if (!userId) {
      return NextResponse.json({ user: null,error: "No userid in payload" });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, walletAddress: true },
    });
    if (!user){
      return NextResponse.json({user:null, error: "User not found in db"})
    }
    
    return NextResponse.json({ user });
  } catch (err) {
    return NextResponse.json({ user: null,error: (err as Error).message });
  }
}
