import type { NextRequest } from "next/server";
import type { Session } from "next-auth";
import { auth } from "@/app/(auth)/auth";
import { deployBuddyFetch } from "@/lib/deploybuddy/backend";
import { ChatbotError } from "@/lib/errors";

type BackendChatSession = {
  chat_id: string;
  user_id: string;
  title: string;
  created_at?: string;
  updated_at?: string;
};

function getBackendToken(session: Session | null) {
  return session?.backendToken ?? session?.user?.backendToken;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const limit = Math.min(
    Math.max(Number.parseInt(searchParams.get("limit") || "20", 10), 1),
    50
  );
  const endingBefore = searchParams.get("ending_before");

  const session = await auth();
  const token = getBackendToken(session);

  if (!session?.user || !token) {
    return new ChatbotError("unauthorized:chat").toResponse();
  }

  const response = await deployBuddyFetch<BackendChatSession[]>(
    "/api/chat/",
    {},
    token
  );

  const allChats = response.data ?? [];
  const startIndex = endingBefore
    ? Math.max(
        allChats.findIndex((chat) => chat.chat_id === endingBefore) + 1,
        0
      )
    : 0;
  const page = allChats.slice(startIndex, startIndex + limit);

  const chats = page.map((chat) => ({
    id: chat.chat_id,
    title: chat.title || "New Chat",
    userId: chat.user_id,
    visibility: "private" as const,
    createdAt: new Date(chat.created_at ?? chat.updated_at ?? Date.now()),
  }));

  return Response.json({
    chats,
    hasMore: startIndex + limit < allChats.length,
  });
}

export async function DELETE() {
  const session = await auth();
  const token = getBackendToken(session);

  if (!session?.user || !token) {
    return new ChatbotError("unauthorized:chat").toResponse();
  }

  await deployBuddyFetch("/api/chat/", { method: "DELETE" }, token);

  return Response.json({ deletedCount: 0 }, { status: 200 });
}
