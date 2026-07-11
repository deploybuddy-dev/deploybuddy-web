import { z } from "zod";
import { auth } from "@/app/(auth)/auth";
import { ChatbotError } from "@/lib/errors";

// DeployBuddy: document/artifact management is not a core feature.
// These stubs keep the UI from crashing while the backend doesn't
// support document storage. The old code imported directly from
// @/lib/db/queries which crashed at build time.

const documentSchema = z.object({
  content: z.string(),
  title: z.string(),
  kind: z.enum(["text", "code", "image", "sheet"]),
  isManualEdit: z.boolean().optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return new ChatbotError(
      "bad_request:api",
      "Parameter id is missing"
    ).toResponse();
  }

  const session = await auth();

  if (!session?.user) {
    return new ChatbotError("unauthorized:document").toResponse();
  }

  // Return empty documents array — backend doesn't support documents yet
  return Response.json([], { status: 200 });
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return new ChatbotError(
      "bad_request:api",
      "Parameter id is required."
    ).toResponse();
  }

  const session = await auth();

  if (!session?.user) {
    return new ChatbotError("unauthorized:document").toResponse();
  }

  let content: string;
  let title: string;
  let kind: string;

  try {
    const parsed = documentSchema.parse(await request.json());
    content = parsed.content;
    title = parsed.title;
    kind = parsed.kind;
  } catch {
    return new ChatbotError(
      "bad_request:api",
      "Invalid request body."
    ).toResponse();
  }

  // Stub: return a fake document record
  const now = new Date().toISOString();
  return Response.json(
    [{ id, title, kind, content, userId: session.user.id, createdAt: now }],
    { status: 200 }
  );
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return new ChatbotError(
      "bad_request:api",
      "Parameter id is required."
    ).toResponse();
  }

  const session = await auth();

  if (!session?.user) {
    return new ChatbotError("unauthorized:document").toResponse();
  }

  return Response.json([], { status: 200 });
}
