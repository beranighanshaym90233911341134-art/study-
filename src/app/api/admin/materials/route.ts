import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";
import * as jose from "jose";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;
    
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "super_secret_key_123");
    const { payload } = await jose.jwtVerify(token, secret);
    
    if (payload.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { title, description, type, url } = await req.json();

    if (!title || !type || !url) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const material = await prisma.material.create({
      data: {
        title,
        description,
        type,
        url
      }
    });

    return NextResponse.json({ message: "Material added successfully", material }, { status: 201 });
  } catch (error) {
    console.error("Add material error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
