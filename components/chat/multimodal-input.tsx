"use client";

import type { UseChatHelpers } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import {
  ArrowUpIcon,
  BotIcon,
  CheckCircle2Icon,
  CloudIcon,
  CpuIcon,
  ChevronDown,
  FileUpIcon,
  KeyRoundIcon,
  SettingsIcon,
  XIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { useLocalStorage, useWindowSize } from "usehooks-ts";

import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorGroup,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorName,
  ModelSelectorTrigger,
} from "@/components/ai-elements/model-selector";
import type { ChatMessage } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "../ai-elements/prompt-input";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { StopIcon } from "./icons";
import {
  type SlashCommand,
  SlashCommandMenu,
  slashCommands,
} from "./slash-commands";
import { SuggestedActions } from "./suggested-actions";
import { useActiveChat } from "@/hooks/use-active-chat";

// MODES
const CHAT_MODES = [
  { id: "chat", name: "Standard Chat", icon: BotIcon, description: "Chat with AI." },
  { id: "recommender", name: "Architecture Advisor", icon: CpuIcon, description: "Get cloud architecture recommendations." },
  { id: "deploying", name: "Automated Deployment", icon: CloudIcon, description: "Automated deployment for your repository." },
];

const DEFAULT_ADVISOR_CONFIG = {
  repoUrl: "",
  region: "ap-southeast",
  budget: "20",
  serviceType: "fullstack",
  ccu: "100",
  geography: "Indonesia",
  providerTarget: "auto",
  project: "",
  deployAfterBlueprint: false,
  apiKeysJson: "",
  environmentVariablesJson: "",
  dryRun: true,
};

const SERVICE_TYPE_LABELS: Record<string, string> = {
  frontend: "Frontend Application",
  backend: "Backend API",
  fullstack: "Fullstack Architecture",
};

const PROVIDER_LABELS: Record<string, string> = {
  auto: "Auto Recommendation",
  vercel: "Vercel",
  netlify: "Netlify",
  render: "Render",
  railway: "Railway",
  neon: "Neon",
  supabase: "Supabase",
  modal: "Modal",
  aws: "AWS",
  azure: "Azure",
  gcp: "GCP",
  huggingface: "Hugging Face",
  replicate: "Replicate",
  mongodb: "MongoDB",
};

function normalizeProviderName(provider: string) {
  const normalized = provider.trim().toLowerCase();
  const aliases: Record<string, string> = {
    vercel: "vercel",
    netlify: "netlify",
    render: "render",
    "render.com": "render",
    railway: "railway",
    "railway.app": "railway",
    neon: "neon",
    "neon.tech": "neon",
    supabase: "supabase",
    modal: "modal",
    "modal.com": "modal",
    aws: "aws",
    "amazon web services": "aws",
    azure: "azure",
    gcp: "gcp",
    "google cloud": "gcp",
    "hugging face": "huggingface",
    huggingface: "huggingface",
    replicate: "replicate",
    mongodb: "mongodb",
    mongo: "mongodb",
  };

  return aliases[normalized] ?? normalized.replace(/\s+/g, "-");
}

function providerLabel(provider: string) {
  return PROVIDER_LABELS[provider] ?? provider;
}

function uniqueProviders(providers: string[]) {
  return Array.from(
    new Set(
      providers
        .map(normalizeProviderName)
        .filter((provider) => provider && provider !== "auto")
    )
  );
}

function providersFromBlueprint(blueprint?: Record<string, unknown>) {
  if (!blueprint) {
    return [];
  }

  const providers: string[] = [];
  const apiKeys = blueprint.apiKeys;
  const credentials = blueprint.credentials;
  const services = blueprint.services;

  if (apiKeys && typeof apiKeys === "object" && !Array.isArray(apiKeys)) {
    providers.push(...Object.keys(apiKeys));
  }

  if (
    credentials &&
    typeof credentials === "object" &&
    !Array.isArray(credentials)
  ) {
    providers.push(...Object.keys(credentials));
  }

  if (Array.isArray(services)) {
    providers.push(
      ...services
      .filter((service): service is Record<string, unknown> =>
        Boolean(service && typeof service === "object" && !Array.isArray(service))
      )
      .map((service) =>
        typeof service.provider === "string" ? service.provider : ""
      )
    );
  }

  if (Array.isArray(blueprint.resources)) {
    providers.push(
      ...blueprint.resources
        .filter((resource): resource is Record<string, unknown> =>
          Boolean(resource && typeof resource === "object" && !Array.isArray(resource))
        )
        .map((resource) =>
          typeof resource.provider === "string" ? resource.provider : ""
        )
    );
  }

  if (typeof blueprint.provider === "string") {
    providers.push(blueprint.provider);
  }

  const recommendation = blueprint.recommendation;
  if (
    recommendation &&
    typeof recommendation === "object" &&
    !Array.isArray(recommendation)
  ) {
    const record = recommendation as Record<string, unknown>;
    if (typeof record.primary_provider === "string") {
      providers.push(record.primary_provider);
    }
  }

  const architectureRecommendation = blueprint.architecture_recommendation;
  if (
    architectureRecommendation &&
    typeof architectureRecommendation === "object" &&
    !Array.isArray(architectureRecommendation)
  ) {
    const record = architectureRecommendation as Record<string, unknown>;
    if (typeof record.primary_provider === "string") {
      providers.push(record.primary_provider);
    }
  }

  const nestedBlueprint = blueprint.deploybuddy_blueprint;
  if (
    nestedBlueprint &&
    typeof nestedBlueprint === "object" &&
    !Array.isArray(nestedBlueprint)
  ) {
    providers.push(...providersFromBlueprint(nestedBlueprint as Record<string, unknown>));
  }

  const shapedBlueprint = blueprint.blueprint;
  if (
    shapedBlueprint &&
    typeof shapedBlueprint === "object" &&
    !Array.isArray(shapedBlueprint)
  ) {
    providers.push(...providersFromBlueprint(shapedBlueprint as Record<string, unknown>));
  }

  const deploymentRequest = blueprint.deploymentRequest;
  if (
    deploymentRequest &&
    typeof deploymentRequest === "object" &&
    !Array.isArray(deploymentRequest)
  ) {
    providers.push(...providersFromBlueprint(deploymentRequest as Record<string, unknown>));
  }

  return uniqueProviders(providers);
}

function providersFromPendingDeployment(
  pendingDeployment: NonNullable<ReturnType<typeof useActiveChat>["pendingDeployment"]> | null
) {
  if (!pendingDeployment) {
    return [];
  }

  return pendingDeployment.providers?.length
    ? uniqueProviders(pendingDeployment.providers)
    : providersFromBlueprint(pendingDeployment.blueprint);
}

function formatProviderList(providers: string[]) {
  return providers.map(providerLabel).join(", ");
}

type ProviderCredentialField = {
  key: string;
  label: string;
  placeholder: string;
  required?: boolean;
  secret?: boolean;
  hint?: string;
};

const PROVIDER_CREDENTIAL_FIELDS: Record<string, ProviderCredentialField[]> = {
  vercel: [
    { key: "token", label: "Access Token", placeholder: "Paste Vercel token", required: true, secret: true },
    { key: "teamId", label: "Team ID", placeholder: "Optional, for team projects", hint: "Leave blank for a personal account." },
  ],
  netlify: [
    { key: "token", label: "Personal Access Token", placeholder: "Paste Netlify token", required: true, secret: true },
    { key: "accountId", label: "Account ID", placeholder: "Optional account or team ID", hint: "Useful when Netlify cannot infer the account." },
  ],
  render: [
    { key: "token", label: "API Key", placeholder: "Paste Render API key", required: true, secret: true },
    { key: "ownerId", label: "Owner / Workspace ID", placeholder: "Optional; detected automatically when possible", hint: "Found in Render account or workspace settings." },
  ],
  railway: [
    { key: "token", label: "API Token", placeholder: "Paste Railway token", required: true, secret: true },
  ],
  neon: [
    { key: "apiKey", label: "API Key", placeholder: "Paste Neon API key", required: true, secret: true },
    { key: "region", label: "Region", placeholder: "Optional, e.g. aws-ap-southeast-1" },
  ],
  supabase: [
    { key: "accessToken", label: "Access Token", placeholder: "Paste Supabase access token", required: true, secret: true },
    { key: "organizationSlug", label: "Organization Slug", placeholder: "Your Supabase organization slug", required: true },
    { key: "databasePassword", label: "Database Password", placeholder: "Password for the new database", required: true, secret: true },
    { key: "region", label: "Region", placeholder: "Optional, defaults to us-east-1" },
  ],
  modal: [
    { key: "tokenId", label: "Token ID", placeholder: "Paste Modal token ID", required: true, secret: true },
    { key: "tokenSecret", label: "Token Secret", placeholder: "Paste Modal token secret", required: true, secret: true },
    { key: "entrypoint", label: "Entrypoint", placeholder: "Optional, defaults to app.py" },
    { key: "environment", label: "Modal Environment", placeholder: "Optional, defaults to main" },
  ],
};

function credentialFieldsForProvider(provider: string) {
  return PROVIDER_CREDENTIAL_FIELDS[provider] ?? [
    {
      key: "token",
      label: "API Token",
      placeholder: `Paste ${providerLabel(provider)} token`,
      required: true,
      secret: true,
    },
  ];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function parseProviderCredentials(value: string, providers: string[]) {
  const trimmed = value.trim();
  if (!trimmed) {
    return {} as Record<string, Record<string, string>>;
  }

  try {
    const parsed = JSON.parse(trimmed);
    if (!isRecord(parsed)) {
      return {};
    }

    return Object.fromEntries(
      Object.entries(parsed)
        .filter(([, credentials]) => isRecord(credentials))
        .map(([provider, credentials]) => [
          normalizeProviderName(provider),
          Object.fromEntries(
            Object.entries(credentials as Record<string, unknown>)
              .filter(([, fieldValue]) => typeof fieldValue === "string")
              .map(([key, fieldValue]) => [key, fieldValue as string])
          ),
        ])
    );
  } catch {
    if (providers.length === 1 && !trimmed.includes("=")) {
      const provider = providers[0];
      const primaryField = credentialFieldsForProvider(provider).find(
        (field) => field.required
      );
      return primaryField
        ? { [provider]: { [primaryField.key]: trimmed } }
        : {};
    }
    return {};
  }
}

function missingRequiredCredentials(value: string, providers: string[]) {
  const credentials = parseProviderCredentials(value, providers);

  return providers.flatMap((provider) =>
    credentialFieldsForProvider(provider)
      .filter(
        (field) =>
          field.required && !credentials[provider]?.[field.key]?.trim()
      )
      .map((field) => `${providerLabel(provider)} ${field.label}`)
  );
}

function ProviderCredentialsForm({
  providers,
  value,
  onChange,
}: {
  providers: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const credentials = useMemo(
    () => parseProviderCredentials(value, providers),
    [providers, value]
  );

  const updateCredential = (
    provider: string,
    field: ProviderCredentialField,
    fieldValue: string
  ) => {
    const nextCredentials = structuredClone(credentials);
    const providerCredentials = {
      ...(nextCredentials[provider] ?? {}),
    };

    if (fieldValue) {
      providerCredentials[field.key] = fieldValue;
    } else {
      delete providerCredentials[field.key];
    }

    if (Object.keys(providerCredentials).length > 0) {
      nextCredentials[provider] = providerCredentials;
    } else {
      delete nextCredentials[provider];
    }

    onChange(
      Object.keys(nextCredentials).length > 0
        ? JSON.stringify(nextCredentials)
        : ""
    );
  };

  if (providers.length === 0) {
    return (
      <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-[11px] text-amber-950 dark:text-amber-100">
        Provider credentials cannot be prepared because no provider was found in the blueprint.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {providers.map((provider) => (
        <div
          className="rounded-xl border border-border/60 bg-background/70 p-3 shadow-sm"
          key={provider}
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <KeyRoundIcon className="size-3.5" />
              </div>
              <div>
                <div className="font-medium text-foreground">
                  {providerLabel(provider)} credentials
                </div>
                <div className="text-[10px] text-muted-foreground">
                  Required by this blueprint
                </div>
              </div>
            </div>
            <CheckCircle2Icon
              className={cn(
                "size-4 shrink-0",
                missingRequiredCredentials(value, [provider]).length === 0
                  ? "text-emerald-500"
                  : "text-muted-foreground/30"
              )}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {credentialFieldsForProvider(provider).map((field) => (
              <div className="space-y-1.5" key={field.key}>
                <label className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  {field.label}
                  {field.required ? (
                    <span className="text-destructive">*</span>
                  ) : (
                    <span className="text-[9px]">(optional)</span>
                  )}
                </label>
                <Input
                  autoComplete="off"
                  className="h-8 bg-background text-xs"
                  onChange={(event) =>
                    updateCredential(provider, field, event.target.value)
                  }
                  placeholder={field.placeholder}
                  spellCheck={false}
                  type={field.secret ? "password" : "text"}
                  value={credentials[provider]?.[field.key] ?? ""}
                />
                {field.hint && (
                  <p className="text-[9px] leading-relaxed text-muted-foreground">
                    {field.hint}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
      <p className="text-[10px] text-muted-foreground">
        Credentials are used once for this deployment request and are not stored by the frontend.
      </p>
    </div>
  );
}

function setCookie(name: string, value: string) {
  const maxAge = 60 * 60 * 24 * 365;
  // biome-ignore lint/suspicious/noDocumentCookie: needed for client-side cookie setting
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}`;
}

function PureMultimodalInput({
  chatId,
  input,
  setInput,
  status,
  stop,
  messages,
  setMessages,
  sendMessage,
  className,
  editingMessage,
  onCancelEdit,
  isLoading,
}: {
  chatId: string;
  input: string;
  setInput: (value: string | ((prev: string) => string)) => void;
  status: UseChatHelpers<ChatMessage>["status"];
  stop: () => void;
  messages: UIMessage[];
  setMessages: UseChatHelpers<ChatMessage>["setMessages"];
  sendMessage: UseChatHelpers<ChatMessage>["sendMessage"] | (() => Promise<void>);
  className?: string;
  editingMessage?: ChatMessage | null;
  onCancelEdit?: () => void;
  isLoading?: boolean;
}) {
  const router = useRouter();
  const { setTheme, resolvedTheme } = useTheme();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imagePicker = useRef<HTMLInputElement>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [attachedImage, setAttachedImage] = useState<{ name: string; url: string } | null>(null);
  const environmentFileInputRef = useRef<HTMLInputElement>(null);
  const { width } = useWindowSize();
  const hasAutoFocused = useRef(false);
  const [environmentFileName, setEnvironmentFileName] = useState("");

  const {
    currentMode, setCurrentMode,
    repoUrl, setRepoUrl,
    region, setRegion,
    budget, setBudget,
    serviceType, setServiceType,
    ccu, setCcu,
    geography, setGeography,
    providerTarget, setProviderTarget,
    project, setProject,
    deployAfterBlueprint, setDeployAfterBlueprint,
    apiKeysJson, setApiKeysJson,
    environmentVariablesJson, setEnvironmentVariablesJson,
    dryRun, setDryRun,
    pendingDeployment, setPendingDeployment
  } = useActiveChat();

  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const previousModeRef = useRef(currentMode);
  const deploymentProviders = useMemo(
    () => providersFromPendingDeployment(pendingDeployment),
    [pendingDeployment]
  );

  useEffect(() => {
    if (previousModeRef.current === currentMode) {
      return;
    }

    previousModeRef.current = currentMode;
    setIsConfigOpen(currentMode !== "chat");
  }, [currentMode]);

  useEffect(() => {
    if (!hasAutoFocused.current && width) {
      const timer = setTimeout(() => {
        textareaRef.current?.focus();
        hasAutoFocused.current = true;
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [width]);

  const [localStorageInput, setLocalStorageInput] = useLocalStorage("input", "");

  useEffect(() => {
    if (textareaRef.current) {
      const domValue = textareaRef.current.value;
      const finalValue = domValue || localStorageInput || "";
      setInput(finalValue);
    }
  }, [localStorageInput, setInput]);

  useEffect(() => {
    setLocalStorageInput(input);
  }, [input, setLocalStorageInput]);

  const handleInput = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = event.target.value;
    setInput(val);

    if (val.startsWith("/") && !val.includes(" ")) {
      setSlashOpen(true);
      setSlashQuery(val.slice(1));
      setSlashIndex(0);
    } else {
      setSlashOpen(false);
    }
  };

  const handleSlashSelect = (cmd: SlashCommand) => {
    setSlashOpen(false);
    setInput("");
    switch (cmd.action) {
      case "new":
        router.push("/chat");
        break;
      case "clear":
        setMessages(() => []);
        break;
      case "rename":
        toast("Rename is available from the sidebar chat menu.");
        break;
      case "theme":
        setTheme(resolvedTheme === "dark" ? "light" : "dark");
        break;
      case "delete":
        toast("Delete this chat?", {
          action: {
            label: "Delete",
            onClick: () => {
              fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/chat?id=${chatId}`, { method: "DELETE" });
              router.push("/chat");
              toast.success("Chat deleted");
            },
          },
        });
        break;
      case "purge":
        toast("Delete all chats?", {
          action: {
            label: "Delete all",
            onClick: () => {
              fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/history`, { method: "DELETE" });
              router.push("/chat");
              toast.success("All chats deleted");
            },
          },
        });
        break;
      default:
        break;
    }
  };

  const [slashOpen, setSlashOpen] = useState(false);
  const [slashQuery, setSlashQuery] = useState("");
  const [slashIndex, setSlashIndex] = useState(0);

  const resetAdvisorConfiguration = useCallback(() => {
    setRepoUrl(DEFAULT_ADVISOR_CONFIG.repoUrl);
    setRegion(DEFAULT_ADVISOR_CONFIG.region);
    setBudget(DEFAULT_ADVISOR_CONFIG.budget);
    setServiceType(DEFAULT_ADVISOR_CONFIG.serviceType);
    setCcu(DEFAULT_ADVISOR_CONFIG.ccu);
    setGeography(DEFAULT_ADVISOR_CONFIG.geography);
    setProviderTarget(DEFAULT_ADVISOR_CONFIG.providerTarget);
    setProject(DEFAULT_ADVISOR_CONFIG.project);
    setDeployAfterBlueprint(DEFAULT_ADVISOR_CONFIG.deployAfterBlueprint);
    setApiKeysJson(DEFAULT_ADVISOR_CONFIG.apiKeysJson);
    setEnvironmentVariablesJson(DEFAULT_ADVISOR_CONFIG.environmentVariablesJson);
    setDryRun(DEFAULT_ADVISOR_CONFIG.dryRun);
    setPendingDeployment(null);
  }, [
    setRepoUrl,
    setRegion,
    setBudget,
    setServiceType,
    setCcu,
    setGeography,
    setProviderTarget,
    setProject,
    setDeployAfterBlueprint,
    setApiKeysJson,
    setEnvironmentVariablesJson,
    setDryRun,
    setPendingDeployment,
  ]);

  const hasValidJsonObject = useCallback((value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      return true;
    }

    try {
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed);
    } catch {
      return false;
    }
  }, []);

  const hasValidEnvironmentInput = useCallback((value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      return true;
    }

    if (trimmed.startsWith("{")) {
      return hasValidJsonObject(trimmed);
    }

    return trimmed.split(/\r?\n/).every((rawLine) => {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) {
        return true;
      }

      const normalizedLine = line.replace(/^export\s+/, "");
      const separatorIndex = normalizedLine.indexOf("=");
      if (separatorIndex <= 0) {
        return false;
      }

      const key = normalizedLine.slice(0, separatorIndex).trim();
      return /^[A-Za-z_][A-Za-z0-9_]*$/.test(key);
    });
  }, [hasValidJsonObject]);

  const handleEnvironmentFile = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";

      if (!file) {
        return;
      }

      if (file.size > 1024 * 1024) {
        toast.error("The env file is too large. Maximum size is 1 MB.");
        return;
      }

      try {
        const contents = await file.text();
        if (contents.includes("\0")) {
          throw new Error("The selected file is not a text file.");
        }

        setEnvironmentVariablesJson(contents);
        setEnvironmentFileName(file.name);
        toast.success(`${file.name} loaded locally.`);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to read the selected env file."
        );
      }
    },
    [setEnvironmentVariablesJson]
  );

  const buildVisibleMessageText = useCallback(() => {
    const userText = input.trim();
    if (currentMode === "chat") {
      return userText;
    }

    const heading =
      currentMode === "recommender"
        ? "Advisor Configuration"
        : "Deployment Configuration";

    const lines = [
      userText,
      "",
      `${heading}:`,
      `- Repository URL: ${repoUrl || "-"}`,
      `- Target Region: ${region || "-"}`,
      `- Service Type: ${(SERVICE_TYPE_LABELS[serviceType] ?? serviceType) || "-"}`,
      `- Budget (USD): ${budget || "-"}`,
      `- Concurrent Users (CCU): ${ccu || "-"}`,
      `- Geography: ${geography || "-"}`,
      `- Provider: ${(PROVIDER_LABELS[providerTarget] ?? providerTarget) || "-"}`,
    ];

    if (currentMode === "deploying") {
      if (pendingDeployment) {
        lines.push(
          `- Blueprint: ${pendingDeployment.blueprintId || pendingDeployment.blueprintPath || "ready"}`,
          `- Blueprint Providers: ${deploymentProviders.length ? formatProviderList(deploymentProviders) : "-"}`,
          `- Project Name: ${project || pendingDeployment.project || "-"}`,
          `- Dry Run: ${dryRun ? "Yes" : "No"}`,
          `- API Key: ${apiKeysJson.trim() ? "Provided (hidden)" : "Not provided"}`,
          `- Environment Variables: ${environmentVariablesJson.trim() ? "Provided (hidden)" : "Not provided"}`
        );
      } else {
        lines.push(
          `- Project Name: ${project || "-"}`,
          "- Deployment Step: Create blueprint first",
          `- Dry Run: ${dryRun ? "Yes" : "No"}`
        );
      }
    }

    return lines.join("\n");
  }, [
    input,
    currentMode,
    repoUrl,
    region,
    serviceType,
    budget,
    ccu,
    geography,
    providerTarget,
    project,
    deployAfterBlueprint,
    dryRun,
    apiKeysJson,
    environmentVariablesJson,
    pendingDeployment,
    deploymentProviders,
  ]);

  const submitForm = useCallback(() => {
    const deploymentAction =
      currentMode === "deploying" && pendingDeployment
        ? "deploy"
        : "create_blueprint";

    if (deploymentAction === "deploy") {
      if (deploymentProviders.length === 0) {
        toast.error("No provider was found in the blueprint.");
        setIsConfigOpen(true);
        return;
      }

      const missingCredentials = missingRequiredCredentials(
        apiKeysJson,
        deploymentProviders
      );
      if (!dryRun && missingCredentials.length > 0) {
        toast.error(`Complete the required credentials: ${missingCredentials.join(", ")}.`);
        setIsConfigOpen(true);
        return;
      }

      if (!hasValidEnvironmentInput(environmentVariablesJson)) {
        toast.error("Invalid Env. Paste .env format (KEY=value) or JSON, or leave blank.");
        setIsConfigOpen(true);
        return;
      }
    }

    window.history.pushState({}, "", `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/chat/${chatId}`);
    const visibleMessageText = buildVisibleMessageText();
    const attachment = currentMode === "chat" ? attachedImage : null;
    const messageText = attachment
      ? `${visibleMessageText}\n\n[${attachment.name}](${attachment.url})`
      : visibleMessageText;
    const requestBodySnapshot = {
      mode: currentMode,
      deploymentAction,
      repo: repoUrl,
      region,
      budget: budget ? Number(budget) : 20,
      ccu: ccu ? Number(ccu) : 100,
      geography,
      serviceType,
      providerTarget,
      project,
      deployAfterBlueprint,
      apiKeysJson,
      environmentVariablesJson,
      dryRun,
      pendingDeployment,
    };

    sendMessage({
      role: "user",
      parts: [
        {
          type: "text",
          text: messageText,
        },
      ],
    }, { body: requestBodySnapshot });

    setAttachedImage(null);
    setLocalStorageInput("");
    setInput("");
    if (currentMode === "recommender" || deploymentAction === "deploy") {
      resetAdvisorConfiguration();
      if (deploymentAction === "deploy") {
        setEnvironmentFileName("");
      }
    } else if (currentMode === "deploying") {
      setEnvironmentFileName("");
    }
    setIsConfigOpen(false);
    if (width && width > 768) {
      textareaRef.current?.focus();
    }
  }, [
    chatId,
    buildVisibleMessageText,
    attachedImage,
    currentMode,
    repoUrl,
    region,
    budget,
    ccu,
    geography,
    serviceType,
    providerTarget,
    project,
    deployAfterBlueprint,
    apiKeysJson,
    environmentVariablesJson,
    dryRun,
    pendingDeployment,
    deploymentProviders,
    hasValidEnvironmentInput,
    sendMessage,
    setLocalStorageInput,
    setInput,
    resetAdvisorConfiguration,
    width,
  ]);

  return (
    <div className={cn("relative flex w-full flex-col gap-4", className)}>
      {editingMessage && onCancelEdit && (
        <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
          <span>Editing message</span>
          <button
            className="rounded px-1.5 py-0.5 text-muted-foreground/50 transition-colors hover:bg-muted hover:text-foreground"
            onMouseDown={(e) => {
              e.preventDefault();
              onCancelEdit();
            }}
            type="button"
          >
            Cancel
          </button>
        </div>
      )}

      {!editingMessage && !isLoading && messages.length === 0 && (
        <SuggestedActions chatId={chatId} sendMessage={sendMessage} />
      )}

      <div className="relative">
        {slashOpen && (
          <SlashCommandMenu
            onClose={() => setSlashOpen(false)}
            onSelect={handleSlashSelect}
            query={slashQuery}
            selectedIndex={slashIndex}
          />
        )}
      </div>

      <PromptInput
        className="[&>div]:rounded-2xl [&>div]:border [&>div]:border-border/30 [&>div]:bg-card/70 [&>div]:shadow-[var(--shadow-composer)] [&>div]:transition-shadow [&>div]:duration-300 [&>div]:focus-within:shadow-[var(--shadow-composer-focus)]"
        onSubmit={() => {
          if (input.startsWith("/")) {
            const query = input.slice(1).trim();
            const cmd = slashCommands.find((c) => c.name === query);
            if (cmd) {
              handleSlashSelect(cmd);
            }
            return;
          }
          if (uploadingImage || (!input.trim() && !(currentMode === "chat" && attachedImage))) {
            return;
          }
          if (status === "ready" || status === "error") {
            submitForm();
          } else {
            toast.error("Please wait for the model to finish its response!");
          }
        }}
      >
        {currentMode !== "chat" && (
          <div className="border-b border-border/30 bg-transparent px-4 py-3">
            <button
              type="button"
              className="flex w-full items-center justify-between text-xs font-medium text-muted-foreground hover:text-foreground"
              onClick={() => setIsConfigOpen(!isConfigOpen)}
            >
              <div className="flex min-w-0 items-center gap-2">
                <SettingsIcon className="size-3.5" />
                <span>
                  {currentMode === "recommender" ? "Advisor Configuration" : "Deployment Configuration"}
                </span>
                {currentMode === "deploying" && pendingDeployment && (
                  <span className="max-w-40 truncate rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[9px] font-medium text-primary">
                    {deploymentProviders.length
                      ? formatProviderList(deploymentProviders)
                      : "Blueprint ready"}
                  </span>
                )}
              </div>
              <ChevronDown className={cn("size-4 transition-transform", isConfigOpen && "rotate-180")} />
            </button>
            {isConfigOpen && (
              <div className="mt-4 grid max-h-[min(58vh,620px)] gap-3 overflow-y-auto pr-1 text-[12px] sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-muted-foreground">Repository URL</label>
                  <Input
                    className="h-8 bg-background text-xs"
                    onChange={(event) => setRepoUrl(event.target.value)}
                    placeholder="https://github.com/..."
                    value={repoUrl}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-muted-foreground">Target Region</label>
                  <Input
                    className="h-8 bg-background text-xs"
                    onChange={(event) => setRegion(event.target.value)}
                    placeholder="ap-southeast"
                    value={region}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-muted-foreground">Service Type</label>
                  <Select value={serviceType} onValueChange={setServiceType}>
                    <SelectTrigger className="h-8 bg-background text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="frontend">Frontend Application</SelectItem>
                      <SelectItem value="backend">Backend API</SelectItem>
                      <SelectItem value="fullstack">Fullstack Architecture</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-muted-foreground">Budget (USD)</label>
                  <Input
                    className="h-8 bg-background text-xs"
                    onChange={(event) => setBudget(event.target.value)}
                    type="number"
                    value={budget}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-muted-foreground">Concurrent Users (CCU)</label>
                  <Input
                    className="h-8 bg-background text-xs"
                    onChange={(event) => setCcu(event.target.value)}
                    type="number"
                    value={ccu}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-muted-foreground">Geography</label>
                  <Input
                    className="h-8 bg-background text-xs"
                    onChange={(event) => setGeography(event.target.value)}
                    placeholder="Indonesia"
                    value={geography}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-muted-foreground">Provider</label>
                  <Select value={providerTarget} onValueChange={setProviderTarget}>
                    <SelectTrigger className="h-8 bg-background text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto Recommendation</SelectItem>
                      <SelectItem value="vercel">Vercel</SelectItem>
                      <SelectItem value="netlify">Netlify</SelectItem>
                      <SelectItem value="render">Render</SelectItem>
                      <SelectItem value="railway">Railway</SelectItem>
                      <SelectItem value="neon">Neon</SelectItem>
                      <SelectItem value="supabase">Supabase</SelectItem>
                      <SelectItem value="modal">Modal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {currentMode === "deploying" && (
                  <>
                    {pendingDeployment && (
                      <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-3 text-blue-950 text-xs dark:text-blue-100 sm:col-span-2">
                        <div className="font-medium">Blueprint ready for deploy</div>
                        <div className="mt-1 text-muted-foreground">
                          {pendingDeployment.blueprintId
                            ? `Blueprint ID: ${pendingDeployment.blueprintId}`
                            : "Blueprint created and ready to be passed to deployer."}
                        </div>
                        <div className="mt-2 text-muted-foreground">
                          {deploymentProviders.length
                            ? `Provider from blueprint: ${formatProviderList(deploymentProviders)}.`
                            : "Provider will follow the blueprint."}{" "}
                          Env can be left blank if the application does not need environment variables.
                        </div>
                      </div>
                    )}
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-muted-foreground">Project Name</label>
                      <Input
                        className="h-8 bg-background text-xs"
                        onChange={(event) => setProject(event.target.value)}
                        placeholder="Optional project name"
                        value={project}
                      />
                    </div>
                    {pendingDeployment ? (
                      <>
                        {dryRun ? (
                          <p className="text-muted-foreground sm:col-span-2">
                            Dry run validates the Blueprint without provider credentials.
                          </p>
                        ) : (
                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="text-muted-foreground">Provider Credentials</label>
                          <ProviderCredentialsForm
                            onChange={setApiKeysJson}
                            providers={deploymentProviders}
                            value={apiKeysJson}
                          />
                        </div>
                        )}
                        <div className="space-y-1.5 sm:col-span-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <label className="text-muted-foreground">Environment Variables</label>
                            <div className="flex items-center gap-1.5">
                              <input
                                className="sr-only"
                                onChange={handleEnvironmentFile}
                                ref={environmentFileInputRef}
                                type="file"
                              />
                              <Button
                                className="h-7 gap-1.5 px-2 text-[10px]"
                                onClick={() => environmentFileInputRef.current?.click()}
                                type="button"
                                variant="outline"
                              >
                                <FileUpIcon className="size-3" />
                                Import .env file
                              </Button>
                              {environmentVariablesJson && (
                                <Button
                                  aria-label="Clear environment variables"
                                  className="size-7 p-0"
                                  onClick={() => {
                                    setEnvironmentVariablesJson("");
                                    setEnvironmentFileName("");
                                  }}
                                  type="button"
                                  variant="ghost"
                                >
                                  <XIcon className="size-3" />
                                </Button>
                              )}
                            </div>
                          </div>
                          {environmentFileName && (
                            <div className="flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-2 text-[10px] text-emerald-700 dark:text-emerald-300">
                              <FileUpIcon className="size-3" />
                              <span className="truncate">Loaded locally: {environmentFileName}</span>
                            </div>
                          )}
                          <Textarea
                            className="min-h-28 resize-y bg-background font-mono text-[11px]"
                            onChange={(event) => {
                              setEnvironmentVariablesJson(event.target.value);
                              setEnvironmentFileName("");
                            }}
                            placeholder={
                              'Optional. Import a .env file or paste its contents here:\nDATABASE_URL="postgresql://..."\nJWT_SECRET="..."'
                            }
                            spellCheck={false}
                            value={environmentVariablesJson}
                          />
                          <p className="text-[10px] text-muted-foreground">
                            The file is converted to text in your browser. Leave this blank when the application needs no env variables.
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="rounded-xl border border-border/50 bg-muted/30 p-3 text-[11px] text-muted-foreground sm:col-span-2">
                        Review the Blueprint before proceeding. Provider API keys are required for a live deployment.
                      </div>
                    )}
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="flex items-center gap-2 text-muted-foreground">
                        <input type="checkbox" checked={dryRun} onChange={e => setDryRun(e.target.checked)} />
                        Dry run mode
                      </label>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        <PromptInputTextarea
          className="min-h-24 text-[13px] leading-relaxed px-4 pt-3.5 pb-1.5 placeholder:text-muted-foreground/35"
          data-testid="multimodal-input"
          onChange={handleInput}
          onKeyDown={(e) => {
            if (slashOpen) {
              const filtered = slashCommands.filter((cmd) => cmd.name.startsWith(slashQuery.toLowerCase()));
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSlashIndex((i) => Math.min(i + 1, filtered.length - 1));
                return;
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setSlashIndex((i) => Math.max(i - 1, 0));
                return;
              }
              if (e.key === "Enter" || e.key === "Tab") {
                e.preventDefault();
                if (filtered[slashIndex]) {
                  handleSlashSelect(filtered[slashIndex]);
                }
                return;
              }
              if (e.key === "Escape") {
                e.preventDefault();
                setSlashOpen(false);
                return;
              }
            }
            if (e.key === "Escape" && editingMessage && onCancelEdit) {
              e.preventDefault();
              onCancelEdit();
            }
          }}
          placeholder={
            editingMessage
              ? "Edit your message..."
              : currentMode === "deploying" && pendingDeployment
                ? 'Type "deploy now" when API key/env is ready...'
                : currentMode === "deploying"
                  ? "Describe the repo and deployment target, then I will generate a blueprint first..."
                  : "Ask anything..."
          }
          ref={textareaRef}
          value={input}
        />
        {currentMode === "chat" && attachedImage && (
          <div className="mx-4 mb-2 flex items-center gap-2 text-xs">
            <a className="truncate underline" href={attachedImage.url} target="_blank" rel="noreferrer">
              {attachedImage.name}
            </a>
            <Button type="button" variant="ghost" size="icon" aria-label="Remove image"
              onClick={() => setAttachedImage(null)}>
              <XIcon className="size-3" />
            </Button>
          </div>
        )}
        <PromptInputFooter className="px-3 pb-3">
          <PromptInputTools>
            <ModeSelectorCompact />
            {currentMode === "chat" && (
              <>
                <input ref={imagePicker} hidden type="file" accept="image/png,image/jpeg"
                  aria-label="Image attachment" onChange={async (event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (!file) return;
                    if (file.size > 5 * 1024 * 1024) {
                      toast.error("Choose an image smaller than 5 MB.");
                      return;
                    }
                    setUploadingImage(true);
                    try {
                      const data = new FormData();
                      data.append("file", file);
                      const response = await fetch((process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/api/files/upload", { method: "POST", body: data });
                      const result = await response.json();
                      if (!response.ok) throw new Error(result.error ?? "Image upload failed");
                      setAttachedImage({ name: result.pathname, url: result.url });
                    } catch (error) {
                      toast.error(error instanceof Error ? error.message : "Image upload failed");
                    } finally {
                      setUploadingImage(false);
                    }
                  }} />
                <Button aria-label="Attach image" title="Attach image" size="icon" variant="ghost"
                  disabled={uploadingImage} onClick={() => imagePicker.current?.click()} type="button">
                  <FileUpIcon className="size-4" />
                </Button>
              </>
            )}
          </PromptInputTools>

          {status === "submitted" ? (
            <StopButton setMessages={setMessages} stop={stop} />
          ) : (
            <PromptInputSubmit
              className={cn(
                "h-7 w-7 rounded-xl transition-all duration-200",
                (input.trim() || (currentMode === "chat" && attachedImage))
                  ? "bg-foreground text-background hover:opacity-85 active:scale-95"
                  : "bg-muted text-muted-foreground/25 cursor-not-allowed"
              )}
              data-testid="send-button"
              disabled={uploadingImage || (!input.trim() && !(currentMode === "chat" && attachedImage))}
              status={status}
              variant="secondary"
            >
              <ArrowUpIcon className="size-4" />
            </PromptInputSubmit>
          )}
        </PromptInputFooter>
      </PromptInput>
    </div>
  );
}

export const MultimodalInput = memo(PureMultimodalInput, (prevProps, nextProps) => {
  if (prevProps.input !== nextProps.input) return false;
  if (prevProps.status !== nextProps.status) return false;
  if (prevProps.editingMessage !== nextProps.editingMessage) return false;
  if (prevProps.isLoading !== nextProps.isLoading) return false;
  if (prevProps.messages.length !== nextProps.messages.length) return false;
  return true;
});

function PureModeSelectorCompact() {
  const [open, setOpen] = useState(false);
  const { currentMode, setCurrentMode } = useActiveChat();

  const selectedModeObj = CHAT_MODES.find(m => m.id === currentMode) ?? CHAT_MODES[0];
  const Icon = selectedModeObj.icon;

  return (
    <ModelSelector onOpenChange={setOpen} open={open}>
      <ModelSelectorTrigger asChild>
        <Button
          className="h-7 max-w-[200px] justify-between gap-1.5 rounded-lg px-2 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
          variant="ghost"
        >
          <Icon className="size-3.5" />
          <ModelSelectorName>{selectedModeObj.name}</ModelSelectorName>
        </Button>
      </ModelSelectorTrigger>
      <ModelSelectorContent>
        <ModelSelectorList>
          <ModelSelectorGroup heading="Mode">
            {CHAT_MODES.map((mode) => (
              <ModelSelectorItem
                key={mode.id}
                value={mode.id}
                onSelect={() => {
                  setCurrentMode(mode.id);
                  setCookie("chat-mode", mode.id);
                  setOpen(false);
                  setTimeout(() => {
                    document.querySelector<HTMLTextAreaElement>("[data-testid='multimodal-input']")?.focus();
                  }, 50);
                }}
                className={cn("flex w-full gap-2", mode.id === currentMode && "border-b border-dashed border-foreground/50")}
              >
                <mode.icon className="size-4" />
                <div className="flex flex-col">
                  <ModelSelectorName>{mode.name}</ModelSelectorName>
                  <span className="text-[10px] text-muted-foreground">{mode.description}</span>
                </div>
              </ModelSelectorItem>
            ))}
          </ModelSelectorGroup>
        </ModelSelectorList>
      </ModelSelectorContent>
    </ModelSelector>
  );
}

const ModeSelectorCompact = memo(PureModeSelectorCompact);

function PureStopButton({
  stop,
  setMessages,
}: {
  stop: () => void;
  setMessages: UseChatHelpers<ChatMessage>["setMessages"];
}) {
  return (
    <Button
      className="h-7 w-7 rounded-full p-1.5 transition-colors hover:bg-muted"
      onClick={(e) => {
        e.preventDefault();
        stop();
        setMessages((messages) => {
          const lastMessage = messages[messages.length - 1];
          const isEmpty = !lastMessage.parts || lastMessage.parts.every((p: any) => p.type === "text" && !p.text);
          if (lastMessage && lastMessage.role === "assistant" && isEmpty) {
            return messages.slice(0, -1);
          }
          return messages;
        });
      }}
      variant="ghost"
    >
      <StopIcon size={14} />
    </Button>
  );
}

const StopButton = memo(PureStopButton);
