import type { Session } from "next-auth";
import { auth } from "@/app/(auth)/auth";
import {
  deployBuddyFetch,
  DeployBuddyBackendError,
} from "@/lib/deploybuddy/backend";
import { ChatbotError } from "@/lib/errors";

function getBackendToken(session: Session | null) {
  return session?.backendToken ?? session?.user?.backendToken;
}

export async function POST(request: Request) {
  const session = await auth();
  const token = getBackendToken(session);

  if (!session?.user || !token) {
    return new ChatbotError("unauthorized:chat").toResponse();
  }

  try {
    const body = await request.json();
    const response = await deployBuddyFetch(
      "/api/deploy/blueprint",
      {
        method: "POST",
        body: JSON.stringify(body),
      },
      token
    );

    return Response.json(response, { status: 200 });
  } catch (error) {
    if (error instanceof DeployBuddyBackendError) {
      return Response.json(error.payload, { status: error.status });
    }

    return Response.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Failed to create blueprint",
      },
      { status: 500 }
    );
  }
}
