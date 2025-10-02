import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const imagesDir = path.join(process.cwd(), "public/images");
    const files = fs.readdirSync(imagesDir);

    const imageFiles = files.filter((f) =>
      /\.(png|jpg|jpeg|gif|webp|svg)$/i.test(f)
    );

    const urls = imageFiles.map((f) => `/images/${f}`);
    return NextResponse.json(urls);
  } catch (err) {
    return NextResponse.json({ error: "Unable to read images directory" }, { status: 500 });
  }
}
