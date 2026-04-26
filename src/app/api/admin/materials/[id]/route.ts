import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";
import * as jose from "jose";

const prisma = new PrismaClient();

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const material = await prisma.material.findUnique({
      where: { id }
    });
    
    if (!material) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 });
    }
    
    return NextResponse.json({ material }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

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

    const { title, description, type, url } = await req.json();

    if (!title || !type || !url) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const material = await prisma.material.update({
      where: { id },
      data: { title, description, type, url }
    });

    return NextResponse.json({ message: "Material updated successfully", material }, { status: 200 });
  } catch (error) {
    console.error("Update material error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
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

    await prisma.material.delete({
      where: { id }
    });

    return NextResponse.json({ message: "Material deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Delete material error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
