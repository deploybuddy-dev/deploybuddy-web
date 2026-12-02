"use server";

import { AuthError } from "next-auth";
import { z } from "zod";
import {
  DeployBuddyBackendError,
  registerToDeployBuddyBackend,
} from "@/lib/deploybuddy/backend";
import { signIn } from "./auth";

const authFormSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

export type LoginActionState = {
  status: "idle" | "in_progress" | "success" | "failed" | "invalid_data";
  message?: string;
};

export const login = async (
  _: LoginActionState,
  formData: FormData
): Promise<LoginActionState> => {
  try {
    const validatedData = authFormSchema.parse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    await signIn("credentials", {
      email: validatedData.email,
      password: validatedData.password,
      redirect: false,
    });

    return { status: "success" };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        status: "invalid_data",
        message: "Invalid email/password.",
      };
    }

    if (error instanceof AuthError) {
      return {
        status: "failed",
        message: "Invalid email/username or password.",
      };
    }

    return {
      status: "failed",
      message: error instanceof Error ? error.message : "Login failed.",
    };
  }
};

export type RegisterActionState = {
  status:
    | "idle"
    | "in_progress"
    | "success"
    | "failed"
    | "user_exists"
    | "invalid_data";
  message?: string;
};

function makeUsernameFromEmail(email: string) {
  const prefix = email.split("@")[0] || "user";
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 40);
  return `${safePrefix}_${Math.random().toString(36).slice(2, 8)}`;
}

function makeFullNameFromEmail(email: string) {
  const prefix = email.split("@")[0] || "DeployBuddy User";
  return prefix
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export const register = async (
  _: RegisterActionState,
  formData: FormData
): Promise<RegisterActionState> => {
  try {
    const validatedData = authFormSchema.parse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!/[A-Z]/.test(validatedData.password) || !/[0-9]/.test(validatedData.password)) {
      return { status: "invalid_data", message: "Include an uppercase letter and a number in your password." };
    }

    await registerToDeployBuddyBackend({
      fullName: makeFullNameFromEmail(validatedData.email),
      username: makeUsernameFromEmail(validatedData.email),
      email: validatedData.email,
      password: validatedData.password,
    });

    await signIn("credentials", {
      email: validatedData.email,
      password: validatedData.password,
      redirect: false,
    });

    return { status: "success" };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        status: "invalid_data",
        message:
          "Password must be at least 8 characters. Backend also requires uppercase letters and numbers.",
      };
    }

    if (
      error instanceof DeployBuddyBackendError &&
      /already/i.test(error.message)
    ) {
      return { status: "user_exists", message: "This email is already registered. Sign in to continue." };
    }

    return {
      status: "failed",
      message: error instanceof Error ? error.message : "Registration failed.",
    };
  }
};

