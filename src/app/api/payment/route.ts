import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";
import * as jose from "jose";

const prisma = new PrismaClient();

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;
    
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "super_secret_key_123");
    const { payload } = await jose.jwtVerify(token, secret);
    const userId = payload.userId as string;

    // Create payment record
    await prisma.payment.create({
      data: {
        userId,
        amount: 50,
        status: "SUCCESS"
      }
    });

    // Update user isPaid status
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { isPaid: true }
    });

    // Generate new token with updated isPaid status
    const newToken = await new SignJWT({ userId: updatedUser.id, role: updatedUser.role, isPaid: updatedUser.isPaid })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(secret);

    cookieStore.set("auth_token", newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: "/",
    });

    return NextResponse.json({ message: "Payment successful" }, { status: 200 });
  } catch (error) {
    console.error("Payment error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Needed to import SignJWT above
import { SignJWT } from "jose";
