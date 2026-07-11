import { z } from "zod";

const textPartSchema = z.object({
  type: z.enum(["text"]),
  text: z.string().min(1).max(2000),
});

const filePartSchema = z.object({
  type: z.enum(["file"]),
  mediaType: z.enum(["image/jpeg", "image/png"]),
  name: z.string().min(1).max(100),
  url: z.url(),
});

const partSchema = z.union([textPartSchema, filePartSchema]);

const userMessageSchema = z.object({
  id: z.uuid(),
  role: z.enum(["user"]),
  parts: z.array(partSchema),
});

const toolApprovalMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  parts: z.array(z.record(z.string(), z.unknown())),
});

export const postRequestBodySchema = z.object({
  id: z.uuid(),
  message: userMessageSchema.optional(),
  messages: z.array(toolApprovalMessageSchema).optional(),
  mode: z.string().optional(),
  deploymentAction: z.enum(["create_blueprint", "deploy"]).optional(),
  repo: z.string().optional(),
  region: z.string().optional(),
  budget: z.number().optional(),
  ccu: z.number().optional(),
  geography: z.string().optional(),
  serviceType: z.string().optional(),
  providerTarget: z.string().optional(),
  project: z.string().optional(),
  deployAfterBlueprint: z.boolean().optional(),
  apiKeysJson: z.string().optional(),
  environmentVariablesJson: z.string().optional(),
  dryRun: z.boolean().optional(),
  pendingDeployment: z
    .object({
      blueprintId: z.string().optional(),
      blueprintPath: z.string().optional(),
      blueprint: z.record(z.string(), z.unknown()).optional(),
      providers: z.array(z.string()).optional(),
      repo: z.string().optional(),
      project: z.string().optional(),
      providerTarget: z.string().optional(),
      createdAt: z.string().optional(),
    })
    .nullable()
    .optional(),
});

export type PostRequestBody = z.infer<typeof postRequestBodySchema>;
