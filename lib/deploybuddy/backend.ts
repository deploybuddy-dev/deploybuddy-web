import "server-only";

export type DeployBuddyResponse<T = unknown> = {
  success: boolean;
  message?: string;
  data?: T;
};

export type BackendUser = {
  user_id?: string;
  full_name?: string;
  email?: string;
  username?: string;
  avatar_url?: string;
  created_at?: string;
  updated_at?: string;
};

export type BackendAuthData = {
  token: string;
  user?: BackendUser;
};

export class DeployBuddyBackendError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.name = "DeployBuddyBackendError";
    this.status = status;
    this.payload = payload;
  }
}

export function getDeployBuddyBackendUrl() {
  return (
    process.env.DEPLOYBUDDY_BACKEND_URL ||
    process.env.NEXT_PUBLIC_DEPLOYBUDDY_BACKEND_URL ||
    "http://localhost:6767"
  ).replace(/\/$/, "");
}

export async function deployBuddyFetch<T = unknown>(
  path: string,
  init: RequestInit = {},
  token?: string
) {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${getDeployBuddyBackendUrl()}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  const rawBody = await response.text();
  let payload: DeployBuddyResponse<T> | Record<string, unknown> | undefined;

  if (rawBody) {
    try {
      payload = JSON.parse(rawBody);
    } catch {
      payload = { raw: rawBody };
    }
  }

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : `DeployBuddy backend returned ${response.status}`;

    throw new DeployBuddyBackendError(message, response.status, payload);
  }

  return payload as DeployBuddyResponse<T>;
}

export function decodeBackendToken(token: string): BackendUser {
  const [, payload] = token.split(".");
  if (!payload) {
    return {};
  }

  try {
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "="
    );
    const parsed = JSON.parse(Buffer.from(padded, "base64").toString("utf8"));

    return {
      user_id: parsed.user_id,
      email: parsed.email,
      username: parsed.username,
      full_name: parsed.name,
    };
  } catch {
    return {};
  }
}

export async function loginToDeployBuddyBackend({
  identifier,
  password,
}: {
  identifier: string;
  password: string;
}) {
  const response = await deployBuddyFetch<BackendAuthData>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ identifier, password }),
  });

  if (!response.data?.token) {
    throw new DeployBuddyBackendError(
      "Backend did not return an auth token",
      500,
      response
    );
  }

  const tokenUser = decodeBackendToken(response.data.token);

  return {
    token: response.data.token,
    user: response.data.user ?? tokenUser,
  };
}

export async function registerToDeployBuddyBackend({
  fullName,
  username,
  email,
  password,
}: {
  fullName: string;
  username: string;
  email: string;
  password: string;
}) {
  const response = await deployBuddyFetch<BackendAuthData>(
    "/api/auth/register",
    {
      method: "POST",
      body: JSON.stringify({
        full_name: fullName,
        username,
        email,
        password,
      }),
    }
  );

  if (!response.data?.token) {
    throw new DeployBuddyBackendError(
      "Backend did not return an auth token",
      500,
      response
    );
  }

  return {
    token: response.data.token,
    user: response.data.user ?? decodeBackendToken(response.data.token),
  };
}

