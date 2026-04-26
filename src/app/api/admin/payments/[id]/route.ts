import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";
import * as jose from "jose";

const prisma = new PrismaClient();

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;
    
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "super_secret_key_123");
    const { payload } = await jose.jwtVerify(token, secret);
    
    if (payload.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { status, userId } = await req.json();

    if (!status || !userId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const payment = await prisma.payment.update({
      where: { id },
      data: { status }
    });

    if (status === "SUCCESS") {
      await prisma.user.update({
        where: { id: userId },
        data: { isPaid: true }
      });
    } else if (status === "REJECTED") {
       await prisma.user.update({
        where: { id: userId },
        data: { isPaid: false }
      });
    }

    return NextResponse.json({ message: "Payment status updated", payment }, { status: 200 });
  } catch (error) {
    console.error("Update payment error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
