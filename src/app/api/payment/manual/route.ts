import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";
import * as jose from "jose";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { transactionId } = await req.json();

    if (!transactionId || transactionId.length < 8) {
      return NextResponse.json({ error: "Invalid Transaction ID" }, { status: 400 });
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;
    
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "super_secret_key_123");
    const { payload } = await jose.jwtVerify(token, secret);
    const userId = payload.userId as string;

    // Check if a payment with this transaction ID already exists
    const existingPayment = await prisma.payment.findUnique({
      where: { transactionId }
    });

    if (existingPayment) {
      return NextResponse.json({ error: "Transaction ID already submitted" }, { status: 400 });
    }

    // Create a PENDING payment record
    const payment = await prisma.payment.create({
      data: {
        userId,
        amount: 50,
        transactionId,
        status: "PENDING"
      }
    });

    return NextResponse.json({ message: "Payment details submitted successfully", payment }, { status: 201 });
  } catch (error) {
    console.error("Manual payment error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
