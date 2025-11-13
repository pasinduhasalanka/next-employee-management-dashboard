import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "");
    
    console.log("📋 GET /api/employees");
    
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
      email: string;
      role: string;
    };

    console.log("✅ User:", decoded.email, "Role:", decoded.role);

    // STAFF can only see their own data, ADMIN sees all
    const employees = await prisma.employee.findMany({
      where: decoded.role === "STAFF" ? { userId: decoded.userId } : {},
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    console.log("✅ Found", employees.length, "employees");

    return NextResponse.json(employees);
  } catch (error: any) {
    console.error("❌ Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "");
    
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
      email: string;
      role: string;
    };

    // Only ADMIN can create employees
    if (decoded.role !== "ADMIN") {
      console.log("❌ Access denied - User is not ADMIN");
      return NextResponse.json(
        { error: "Only administrators can create employees" },
        { status: 403 }
      );
    }

    const { name, position, salary } = await request.json();

    console.log("➕ Creating employee:", { name, position, salary });

    if (!name || !position || !salary) {
      return NextResponse.json(
        { error: "Name, position, and salary are required" },
        { status: 400 }
      );
    }

    const employee = await prisma.employee.create({
      data: {
        name,
        position,
        salary: Number(salary),
        userId: decoded.userId,
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    console.log("✅ Employee created:", employee.id);

    return NextResponse.json(employee, { status: 201 });
  } catch (error: any) {
    console.error("❌ Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create" },
      { status: 500 }
    );
  }
}