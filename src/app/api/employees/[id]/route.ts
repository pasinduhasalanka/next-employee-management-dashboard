import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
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

    // Only ADMIN can edit
    if (decoded.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only administrators can edit employees" },
        { status: 403 }
      );
    }

    const { name, position, salary } = await request.json();

    const employee = await prisma.employee.update({
      where: { id: params.id },
      data: {
        name,
        position,
        salary: Number(salary),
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

    console.log("✅ Employee updated:", employee.id);

    return NextResponse.json(employee);
  } catch (error: any) {
    console.error("❌ Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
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

    // Only ADMIN can delete
    if (decoded.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only administrators can delete employees" },
        { status: 403 }
      );
    }

    await prisma.employee.delete({
      where: { id: params.id },
    });

    console.log("✅ Employee deleted:", params.id);

    return NextResponse.json({ message: "Employee deleted" });
  } catch (error: any) {
    console.error("❌ Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete" },
      { status: 500 }
    );
  }
}