"use client";

import {
  BracesIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  Layers3Icon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { MessageResponse } from "@/components/ai-elements/message";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

type BlueprintService = {
  id: string;
  type?: string;
  provider?: string;
  framework?: string;
};

type ParsedBlueprintMessage = {
  before: string;
  after: string;
  blueprint: Record<string, unknown>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function textValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function parseBlueprintMessage(text: string): ParsedBlueprintMessage | null {
  const headingIndex = text.indexOf("## DeployBuddy Blueprint");
  if (headingIndex < 0) {
    return null;
  }

  const blueprintSection = text.slice(headingIndex);
  const jsonFence = /```json\s*([\s\S]*?)```/i.exec(blueprintSection);
  if (!jsonFence) {
    return null;
  }

  try {
    const blueprint = JSON.parse(jsonFence[1]);
    if (!isRecord(blueprint)) {
      return null;
    }

    return {
      before: text.slice(0, headingIndex).trim(),
      after: blueprintSection.slice((jsonFence.index ?? 0) + jsonFence[0].length).trim(),
      blueprint,
    };
  } catch {
    return null;
  }
}

function unwrapBlueprint(value: Record<string, unknown>) {
  let current = value;

  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(current.services) || isRecord(current.repo_context)) {
      return current;
    }

    const nested = [
      current.deploybuddy_blueprint,
      current.deploymentRequest,
      current.blueprint,
    ].find(isRecord);

    if (!nested) {
      return current;
    }
    current = nested;
  }

  return current;
}

function normalizeProvider(value: string) {
  return value.trim().toLowerCase().replace(".com", "");
}

function providerLabel(value: string) {
  const labels: Record<string, string> = {
    vercel: "Vercel",
    netlify: "Netlify",
    render: "Render",
    railway: "Railway",
    neon: "Neon",
    supabase: "Supabase",
    modal: "Modal",
  };
  const normalized = normalizeProvider(value);
  return labels[normalized] ?? value;
}

function blueprintDetails(rawBlueprint: Record<string, unknown>) {
  const blueprint = unwrapBlueprint(rawBlueprint);
  const project = blueprint.project;
  const projectRecord = isRecord(project) ? project : undefined;
  const repoContext = isRecord(blueprint.repo_context)
    ? blueprint.repo_context
    : undefined;
  const recommendation = isRecord(blueprint.recommendation)
    ? blueprint.recommendation
    : undefined;

  const projectName =
    textValue(projectRecord?.name) ??
    textValue(project) ??
    textValue(blueprint.projectName) ??
    textValue(blueprint.project_name) ??
    "Deployment Blueprint";
  const environment =
    textValue(projectRecord?.environment) ?? textValue(blueprint.environment);
  const blueprintId =
    textValue(blueprint.blueprint_id) ?? textValue(rawBlueprint.blueprint_id);

  const services: BlueprintService[] = [];
  if (Array.isArray(blueprint.services)) {
    blueprint.services.forEach((service, index) => {
      if (!isRecord(service)) {
        return;
      }
      services.push({
        id: textValue(service.id) ?? textValue(service.name) ?? `service-${index + 1}`,
        type: textValue(service.type),
        provider: textValue(service.provider),
        framework: textValue(service.framework) ?? textValue(service.engine),
      });
    });
  } else if (Array.isArray(repoContext?.layers)) {
    repoContext.layers.forEach((layer, index) => {
      if (typeof layer === "string") {
        services.push({ id: layer, type: layer });
        return;
      }
      if (isRecord(layer)) {
        services.push({
          id: textValue(layer.id) ?? textValue(layer.name) ?? `layer-${index + 1}`,
          type: textValue(layer.type),
          provider: textValue(layer.provider),
          framework: textValue(layer.framework),
        });
      }
    });
  }

  const providers = Array.from(
    new Set(
      [
        ...services.map((service) => service.provider),
        textValue(recommendation?.primary_provider),
      ]
        .filter((provider): provider is string => Boolean(provider))
        .map(normalizeProvider)
    )
  );

  return {
    blueprintId,
    environment,
    projectName,
    providers,
    services,
  };
}

function BlueprintCard({ blueprint }: { blueprint: Record<string, unknown> }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const details = useMemo(() => blueprintDetails(blueprint), [blueprint]);
  const formattedBlueprint = useMemo(
    () => JSON.stringify(blueprint, null, 2),
    [blueprint]
  );

  const copyBlueprint = async () => {
    try {
      await navigator.clipboard.writeText(formattedBlueprint);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-3 w-full max-w-3xl overflow-hidden rounded-2xl border border-primary/20 bg-card shadow-[var(--shadow-card)]">
      <div className="border-b border-border/50 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <BracesIcon className="size-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-sm font-semibold">{details.projectName}</h3>
                <Badge className="border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" variant="outline">
                  Blueprint ready
                </Badge>
              </div>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
                {details.blueprintId && <span>ID: {details.blueprintId}</span>}
                {details.environment && <span>Environment: {details.environment}</span>}
                <span>{details.services.length} service{details.services.length === 1 ? "" : "s"}</span>
              </div>
            </div>
          </div>
          {details.providers.length > 0 && (
            <div className="flex flex-wrap justify-end gap-1.5">
              {details.providers.map((provider) => (
                <Badge key={provider} variant="secondary">
                  {providerLabel(provider)}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      {details.services.length > 0 && (
        <div className="grid gap-2 border-b border-border/50 p-3 sm:grid-cols-2 sm:p-4">
          {details.services.map((service) => (
            <div
              className="flex min-w-0 items-center gap-2.5 rounded-xl border border-border/50 bg-muted/25 px-3 py-2.5"
              key={service.id}
            >
              <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-background text-muted-foreground ring-1 ring-border/50">
                <Layers3Icon className="size-3.5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-[11px] font-medium">{service.id}</div>
                <div className="truncate text-[9px] text-muted-foreground">
                  {[service.type, service.framework, service.provider && providerLabel(service.provider)]
                    .filter(Boolean)
                    .join(" · ") || "Configured service"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Collapsible onOpenChange={setDetailsOpen} open={detailsOpen}>
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
          <CollapsibleTrigger asChild>
            <Button className="h-7 gap-1.5 px-2 text-[10px]" type="button" variant="ghost">
              <ChevronDownIcon
                className={cn("size-3 transition-transform", detailsOpen && "rotate-180")}
              />
              {detailsOpen ? "Hide Blueprint JSON" : "View Blueprint JSON"}
            </Button>
          </CollapsibleTrigger>
          <Button
            className="h-7 gap-1.5 px-2 text-[10px]"
            onClick={copyBlueprint}
            type="button"
            variant="outline"
          >
            {copied ? <CheckIcon className="size-3" /> : <CopyIcon className="size-3" />}
            {copied ? "Copied" : "Copy JSON"}
          </Button>
        </div>
        <CollapsibleContent>
          <div className="border-t border-border/50 bg-muted/20 p-3 sm:p-4">
            <pre className="max-h-[24rem] max-w-full overflow-auto rounded-xl border border-border/60 bg-background p-3 text-[10px] leading-relaxed text-foreground">
              <code>{formattedBlueprint}</code>
            </pre>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

export function BlueprintMessage({ text }: { text: string }) {
  const parsed = useMemo(() => parseBlueprintMessage(text), [text]);

  if (!parsed) {
    return <MessageResponse>{text}</MessageResponse>;
  }

  return (
    <div className="min-w-0 max-w-full">
      {parsed.before && <MessageResponse>{parsed.before}</MessageResponse>}
      <BlueprintCard blueprint={parsed.blueprint} />
      {parsed.after && <MessageResponse>{parsed.after}</MessageResponse>}
    </div>
  );
}
