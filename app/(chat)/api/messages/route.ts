import { auth } from "@/app/(auth)/auth";
import { deployBuddyFetch } from "@/lib/deploybuddy/backend";
import { ChatbotError } from "@/lib/errors";
import type { ChatMessage } from "@/lib/types";
import type { Session } from "next-auth";

type BackendMessage = {
  message_id: string;
  sender_type: "user" | "assistant" | "system";
  content: string;
  created_at?: string;
};

type BackendChatSession = {
  chat_id: string;
  user_id: string;
  title: string;
  messages?: BackendMessage[];
};

function getBackendToken(session: Session | null) {
  return session?.backendToken ?? session?.user?.backendToken;
}

function toUiMessage(message: BackendMessage): ChatMessage {
  // UIMessage only supports 'user' and 'assistant' roles.
  // Backend's 'system' sender_type is mapped to 'assistant'.
  const role: "user" | "assistant" =
    message.sender_type === "user" ? "user" : "assistant";

  return {
    id: message.message_id,
    role,
    parts: [{ type: "text", text: message.content }],
    metadata: {
      createdAt: message.created_at ?? new Date().toISOString(),
    },
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const chatId = searchParams.get("chatId");

  if (!chatId) {
    return Response.json({ error: "chatId required" }, { status: 400 });
  }

  const session = await auth();
  const token = getBackendToken(session);

  if (!session?.user || !token) {
    return new ChatbotError("unauthorized:chat").toResponse();
  }

  const response = await deployBuddyFetch<BackendChatSession>(
    `/api/chat/${chatId}`,
    {},
    token
  );

  return Response.json({
    messages: (response.data?.messages ?? []).map(toUiMessage),
    visibility: "private",
    userId: response.data?.user_id ?? session.user.id,
    isReadonly: false,
  });
}
