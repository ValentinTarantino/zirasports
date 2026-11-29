import { Readable } from "node:stream";
import { v2 as cloudinary } from "cloudinary";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";

if (process.env.CLOUDINARY_URL) {
  cloudinary.config({ cloudinary_url: process.env.CLOUDINARY_URL });
} else {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

function uploadToCloudinary(file: File) {
  return new Promise<{ secure_url: string }>((resolve, reject) => {
    const handleUpload = (error: unknown, result?: { secure_url: string }) => {
      if (error) reject(error);
      else if (result) resolve({ secure_url: result.secure_url });
      else reject(new Error("Cloudinary terminó la subida sin devolver el recurso."));
    };
    const uploader = cloudinary.uploader.upload_stream({ folder: "zirasport/players", resource_type: "image" }, handleUpload);
    Readable.fromWeb(file.stream() as unknown as import("node:stream/web").ReadableStream<Uint8Array>).pipe(uploader);
  });
}

export async function POST(request: Request) {
  try {
    await requireAdmin();

    const hasCloudinaryConfig = Boolean(process.env.CLOUDINARY_URL || (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET));
    if (!hasCloudinaryConfig) {
      return NextResponse.json({ error: "Cloudinary no está configurado." }, { status: 500 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Seleccioná un archivo." }, { status: 400 });
    }

    const allowed = ["image/avif", "image/gif", "image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) return NextResponse.json({ error: "Formato no compatible." }, { status: 415 });
    if (file.size > 50 * 1024 * 1024) return NextResponse.json({ error: "El archivo no puede superar los 50 MB." }, { status: 413 });

    const uploaded = await uploadToCloudinary(file);
    return NextResponse.json({ url: uploaded.secure_url });
  } catch (error) {
    if (error instanceof Error && error.message.includes("redirect")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    console.error("Player photo upload failed", error);
    return NextResponse.json({ error: "No se pudo subir la foto." }, { status: 500 });
  }
}
