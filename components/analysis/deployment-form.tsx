"use client";

import { DollarSign, Github, Layers, Server, Target } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const SERVICE_TYPES = [
  { label: "Frontend Application", value: "frontend" },
  { label: "Backend API", value: "backend" },
  { label: "Fullstack Architecture", value: "fullstack" },
];

const PROVIDERS = [
  { label: "Auto Recommendation", value: "auto" },
  { label: "Vercel", value: "vercel" },
  { label: "Netlify", value: "netlify" },
  { label: "Render", value: "render" },
  { label: "Railway", value: "railway" },
  { label: "Neon", value: "neon" },
  { label: "Supabase", value: "supabase" },
  { label: "Modal", value: "modal" },
];

type ApiResult = {
  success?: boolean;
  message?: string;
  data?: Record<string, unknown>;
};

function parseApiKeys(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }
  return JSON.parse(trimmed);
}

function extractData(payload: ApiResult) {
  return (payload.data ?? payload) as Record<string, unknown>;
}

function extractBlueprint(data: Record<string, unknown>) {
  return (
    data.blueprint ||
    data.deploybuddy_blueprint ||
    (data.intelligence as Record<string, unknown> | undefined)
      ?.deploybuddy_blueprint
  );
}

function extractBlueprintPath(data: Record<string, unknown>) {
  const savedTo = data.saved_to || data.blueprintPath || data.blueprint_path;
  return typeof savedTo === "string" ? savedTo : undefined;
}

async function postJson(path: string, body: Record<string, unknown>) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const payload = (await response.json()) as ApiResult;

  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || `Request failed with ${response.status}`);
  }

  return payload;
}

export function DeploymentForm({ mode = "recommender" }: { mode?: string }) {
  const isDeploying = mode === "deploying";
  const [region, setRegion] = useState("ap-southeast");
  const [budget, setBudget] = useState("20");
  const [repoUrl, setRepoUrl] = useState("");
  const [serviceType, setServiceType] = useState("fullstack");
  const [provider, setProvider] = useState("auto");
  const [project, setProject] = useState("");
  const [apiKeysJson, setApiKeysJson] = useState("");
  const [dryRun, setDryRun] = useState(true);
  const [deployAfterBlueprint, setDeployAfterBlueprint] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  const prompt = useMemo(() => {
    const providerText =
      provider === "auto"
        ? "choose the most suitable provider"
        : `prioritize provider ${provider}`;

    return [
      isDeploying
        ? "Generate deployment blueprint and prepare for deployment."
        : "Generate cloud architecture recommendation and DeployBuddy blueprint.",
      `Service type: ${serviceType || "fullstack"}.`,
      `Target region: ${region || "ap-southeast"}.`,
      `Monthly budget: USD ${budget || "20"}.`,
      providerText,
    ].join(" ");
  }, [budget, isDeploying, provider, region, serviceType]);

  async function handleSubmit() {
    setError("");
    setResult(null);

    if (!repoUrl.trim()) {
      setError("Repository URL is required for Intelligence to create a blueprint.");
      return;
    }

    setIsLoading(true);

    try {
      const blueprintPayload = await postJson("/api/deploy/blueprint", {
        prompt,
        repo: repoUrl.trim(),
        budget: Number.parseInt(budget || "20", 10),
        ccu: 100,
        region: region || "ap-southeast",
        geography: "Indonesia",
        useGroq: true,
      });

      const blueprintData = extractData(blueprintPayload);
      let finalResult: Record<string, unknown> = {
        blueprint: blueprintPayload,
      };

      if (isDeploying && deployAfterBlueprint) {
        const apiKeys = parseApiKeys(apiKeysJson);
        const blueprintPath = extractBlueprintPath(blueprintData);
        const blueprint = extractBlueprint(blueprintData);

        if (!blueprintPath && !blueprint) {
          throw new Error(
            "Blueprint created successfully, but frontend could not find the blueprint/path to pass to the deployer."
          );
        }

        const deployPayload = await postJson("/api/deploy", {
          ...(blueprintPath ? { blueprintPath } : { blueprint }),
          repo: repoUrl.trim(),
          project: project.trim() || undefined,
          apiKeys,
          options: { dryRun },
        });

        finalResult = {
          ...finalResult,
          deployment: deployPayload,
        };
      }

      setResult(finalResult);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Failed to process request."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-5 rounded-2xl border border-white/10 bg-black/40 p-8 shadow-2xl backdrop-blur-xl">
      <div>
        <Badge
          className="mb-3 border-blue-500/20 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
          variant="secondary"
        >
          {isDeploying ? "Direct Deployment" : "Architecture Advisor"}
        </Badge>
        <h2 className="font-semibold text-2xl text-foreground tracking-tight">
          {isDeploying ? "Deployment Setup" : "Cloud Recommendation"}
        </h2>
        <p className="mt-2 text-muted-foreground text-sm leading-relaxed">
          {isDeploying
            ? "Generate blueprint and proceed to deployer. Provider API keys are one-time use and not stored."
            : "Send repo and requirements for Intelligence to create recommendations and DeployBuddy blueprint."}
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 font-medium text-muted-foreground text-xs uppercase tracking-wider">
            <Github className="size-3.5" /> Repository URL
          </label>
          <Input
            className="border-white/10 bg-black/20 text-white placeholder:text-white/30 focus:border-blue-500/50"
            onChange={(event) => setRepoUrl(event.target.value)}
            placeholder="https://github.com/username/repo"
            value={repoUrl}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 font-medium text-muted-foreground text-xs uppercase tracking-wider">
              <Target className="size-3.5" /> Target Region
            </label>
            <Input
              className="border-white/10 bg-black/20 text-white placeholder:text-white/30 focus:border-blue-500/50"
              onChange={(event) => setRegion(event.target.value)}
              placeholder="ap-southeast"
              value={region}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 font-medium text-muted-foreground text-xs uppercase tracking-wider">
              <DollarSign className="size-3.5" /> Monthly Budget
            </label>
            <Input
              className="border-white/10 bg-black/20 text-white placeholder:text-white/30 focus:border-blue-500/50"
              onChange={(event) => setBudget(event.target.value)}
              placeholder="20"
              type="number"
              value={budget}
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 font-medium text-muted-foreground text-xs uppercase tracking-wider">
              <Layers className="size-3.5" /> Service Type
            </label>
            <Select onValueChange={setServiceType} value={serviceType}>
              <SelectTrigger className="border-white/10 bg-black/20 text-white focus:border-blue-500/50">
                <SelectValue placeholder="Select application type" />
              </SelectTrigger>
              <SelectContent className="border-white/10 bg-zinc-900 text-white">
                {SERVICE_TYPES.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 font-medium text-muted-foreground text-xs uppercase tracking-wider">
              <Server className="size-3.5" /> Provider Target
            </label>
            <Select onValueChange={setProvider} value={provider}>
              <SelectTrigger className="border-white/10 bg-black/20 text-white focus:border-blue-500/50">
                <SelectValue placeholder="Provider" />
              </SelectTrigger>
              <SelectContent className="border-white/10 bg-zinc-900 text-white">
                {PROVIDERS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {isDeploying && (
          <div className="space-y-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <Input
              className="border-white/10 bg-black/20 text-white placeholder:text-white/30 focus:border-blue-500/50"
              onChange={(event) => setProject(event.target.value)}
              placeholder="Project name, optional"
              value={project}
            />

            <label className="flex items-center gap-2 text-muted-foreground text-sm">
              <input
                checked={deployAfterBlueprint}
                onChange={(event) =>
                  setDeployAfterBlueprint(event.target.checked)
                }
                type="checkbox"
              />
              Deploy after blueprint is generated
            </label>

            <label className="flex items-center gap-2 text-muted-foreground text-sm">
              <input
                checked={dryRun}
                onChange={(event) => setDryRun(event.target.checked)}
                type="checkbox"
              />
              Dry run mode
            </label>

            <Textarea
              className="min-h-28 border-white/10 bg-black/20 font-mono text-white text-xs placeholder:text-white/30 focus:border-blue-500/50"
              onChange={(event) => setApiKeysJson(event.target.value)}
              placeholder='Optional apiKeys JSON, e.g.: {"vercel":{"token":"..."},"render":{"token":"...","ownerId":"..."}}'
              value={apiKeysJson}
            />
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-200 text-sm">
          {error}
        </div>
      )}

      <Button
        className="mt-2 h-11 w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-500/20 shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99]"
        disabled={isLoading}
        onClick={handleSubmit}
        type="button"
      >
        {isLoading
          ? "Processing..."
          : isDeploying
            ? "Initiate Deployment"
            : "Generate Strategy"}
      </Button>

      {result && (
        <pre className="max-h-96 overflow-auto rounded-xl border border-white/10 bg-black/40 p-4 text-[11px] text-emerald-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  );
}

