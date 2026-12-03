import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/app/(auth)/auth";

const FileSchema = z.object({
  file: z
    .instanceof(Blob)
    .refine((file) => file.size <= 5 * 1024 * 1024, {
      message: "File size should be less than 5MB",
    })
    .refine((file) => ["image/jpeg", "image/png"].includes(file.type), {
      message: "File type should be JPEG or PNG",
    }),
});

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id || session.user.type === "guest") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (request.body === null) {
    return new Response("Request body is empty", { status: 400 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as Blob;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const validatedFile = FileSchema.safeParse({ file });

    if (!validatedFile.success) {
      const errorMessage = validatedFile.error.issues
        .map((error) => error.message)
        .join(", ");

      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }

    const filename = (formData.get("file") as File).name;
    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const fileBuffer = await file.arrayBuffer();

    try {
      const directory = process.env.DEPLOYBUDDY_UPLOAD_DIR;
      if (directory) {
        const png = fileBuffer.byteLength >= 8 && Buffer.from(fileBuffer, 0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"));
        const jpeg = fileBuffer.byteLength >= 3 && Buffer.from(fileBuffer, 0, 3).equals(Buffer.from("ffd8ff", "hex"));
        if (file.type === "image/png" ? !png : !jpeg) {
          return NextResponse.json({ error: "Image content does not match the file type" }, { status: 400 });
        }
        const owner = ownerDirectory(directory, session.user.id);
        await mkdir(owner, { recursive: true, mode: 0o700 });
        const id = randomUUID() + (png ? ".png" : ".jpg");
        await writeFile(join(owner, id), Buffer.from(fileBuffer), { flag: "wx", mode: 0o600 });
        const url = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/files/upload?id=${id}`;
        return NextResponse.json({ url, pathname: safeName, contentType: file.type });
      }
      const data = await put(`${safeName}`, fileBuffer, {
        access: "public",
      });

      return NextResponse.json(data);
    } catch (_error) {
      return NextResponse.json({ error: "Upload failed" }, { status: 500 });
    }
  } catch (_error) {
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  }
}

function ownerDirectory(root: string, userId: string) {
  return join(root, createHash("sha256").update(userId).digest("hex"));
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.type === "guest") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const root = process.env.DEPLOYBUDDY_UPLOAD_DIR;
  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!root || !/^[a-f0-9-]{36}[.](png|jpg)$/.test(id)) {
    return new Response(null, { status: 404 });
  }
  try {
    const bytes = await readFile(join(ownerDirectory(root, session.user.id), id));
    return new Response(new Uint8Array(bytes), { headers: {
      "Content-Type": id.endsWith(".png") ? "image/png" : "image/jpeg",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    } });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return new Response(null, { status: 404 });
    }
    throw error;
  }
}
