import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { registerSchema } from "@/lib/validations/auth";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  const validation = registerSchema.safeParse(body);

  if (!validation.success) {
    return NextResponse.json(
      { message: "Invalid user details" },
      { status: 400 }
    );
  }

  const { name, email, password } = validation.data;

  await connectDB();

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return NextResponse.json(
      { message: "Email already registered" },
      { status: 409 }
    );
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await User.create({
    name,
    email,
    password: hashedPassword,
  });

  return NextResponse.json(
    { message: "Registration successful!" },
    { status: 201 }
  );
}

