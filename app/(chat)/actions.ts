"use server";

import type { UIMessage } from "ai";
import { cookies } from "next/headers";
import type { VisibilityType } from "@/components/chat/visibility-selector";
import { getTextFromMessage } from "@/lib/utils";

export async function saveChatModelAsCookie(model: string) {
  const cookieStore = await cookies();
  cookieStore.set("chat-model", model);
}

export async function generateTitleFromUserMessage({
  message,
}: {
  message: UIMessage;
}) {
  const text = getTextFromMessage(message).trim().replace(/\s+/g, " ");
  if (!text) {
    return "New Chat";
  }
  return text.length > 64 ? `${text.slice(0, 61)}...` : text;
}

export async function deleteTrailingMessages({ id: _id }: { id: string }) {
  // Backend edit/regenerate support can be added later. For now the UI keeps
  // the local edited message and sends the next request normally.
}

export async function updateChatVisibility({
  chatId: _chatId,
  visibility: _visibility,
}: {
  chatId: string;
  visibility: VisibilityType;
}) {
  // DeployBuddy backend currently stores private chats only.
}

