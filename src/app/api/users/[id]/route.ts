import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // ⭐ AWAIT params here!
    const params = await context.params;
    const userId = params.id;

    const token = request.headers.get("authorization")?.replace("Bearer ", "");
    
    console.log("📝 PUT /api/users/[id] - Updating user:", userId);
    
    if (!token) {
      console.log("❌ No token provided");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
      email: string;
      role: string;
    };

    console.log("✅ User making request:", decoded.email, "Role:", decoded.role);

    // Only ADMIN can edit users
    if (decoded.role !== "ADMIN") {
      console.log("❌ User is not admin");
      return NextResponse.json(
        { error: "Only administrators can edit users" },
        { status: 403 }
      );
    }

    const { name, role } = await request.json();
    
    console.log("📝 Updating user ID:", userId);
    console.log("📝 Updating with data:", { name, role });

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      console.log("❌ User not found:", userId);
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Update the user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    console.log("✅ User updated successfully:", updatedUser.id);

    return NextResponse.json(updatedUser);
  } catch (error: any) {
    console.error("❌ Error updating user:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update user" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // ⭐ AWAIT params here too!
    const params = await context.params;
    const userId = params.id;

    const token = request.headers.get("authorization")?.replace("Bearer ", "");
    
    console.log("🗑️ DELETE /api/users/[id] - Deleting user:", userId);
    
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
      email: string;
      role: string;
    };

    // Only ADMIN can delete users
    if (decoded.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only administrators can delete users" },
        { status: 403 }
      );
    }

    // Prevent admin from deleting themselves
    if (userId === decoded.userId) {
      return NextResponse.json(
        { error: "You cannot delete your own account" },
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Delete the user
    await prisma.user.delete({
      where: { id: userId },
    });

    console.log("✅ User deleted successfully:", userId);

    return NextResponse.json({ message: "User deleted successfully" });
  } catch (error: any) {
    console.error("❌ Error deleting user:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete user" },
      { status: 500 }
    );
  }
}