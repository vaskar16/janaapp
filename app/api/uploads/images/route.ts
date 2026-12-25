import { NextResponse } from "next/server";
import { uploadArticleImage } from "@/lib/db";

const imageExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const maxImageSize = 10 * 1024 * 1024;

async function matchesImageSignature(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (file.type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (file.type === "image/png") {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
      && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  }
  if (file.type === "image/webp") {
    return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF"
      && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  }
  return false;
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Upload a valid image file." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose an image file to upload." }, { status: 400 });
  }
  if (!imageExtensions[file.type] || file.size === 0 || file.size > maxImageSize) {
    return NextResponse.json(
      { error: "Images must be JPG, PNG, or WebP and no larger than 10 MB." },
      { status: 400 },
    );
  }
  if (!(await matchesImageSignature(file))) {
    return NextResponse.json({ error: "The uploaded file does not match its image type." }, { status: 400 });
  }

  try {
    const url = await uploadArticleImage(file, imageExtensions[file.type]);
    return NextResponse.json({ url });
  } catch (error) {
    console.error("POST /api/uploads/images failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not upload image." },
      { status: 500 },
    );
  }
}
