import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { products } from "@/data/products";

export async function POST() {
  await connectDB();

  const existingProducts = await Product.countDocuments();

  if (existingProducts > 0) {
    return NextResponse.json({
      message: "Products already exist",
    });
  }

  await Product.insertMany(products);

  return NextResponse.json({
    message: "Products added successfully!",
  });
}