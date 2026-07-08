"use client";

import { ArrowRight, DollarSign, Github, Globe } from "lucide-react";
import { useState } from "react";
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

const DETECTED_STACK = ["Next.js", "Golang", "PostgreSQL", "Tailwind", "Prisma"];

const SERVICE_TYPES = [
  { label: "Fullstack App", value: "fullstack" },
  { label: "API / Backend", value: "api" },
  { label: "Static Site", value: "static" },
  { label: "Microservice", value: "microservice" },
];

const TARGET_LOCATIONS = [
  { label: "Southeast Asia", value: "sea" },
  { label: "Singapore", value: "singapore" },
  { label: "US East", value: "us-east" },
  { label: "Europe", value: "europe" },
];

export function DeploymentForm() {
  const [repoUrl, setRepoUrl] = useState("");
  const [serviceType, setServiceType] = useState(SERVICE_TYPES[0].value);
  const [targetLocation, setTargetLocation] = useState(
    TARGET_LOCATIONS[0].value
  );
  const [budget, setBudget] = useState("");

  return (
    <div className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-border/50 bg-card p-6 shadow-[var(--shadow-card)]">
      <div>
        <Badge className="mb-2" variant="secondary">
          Quick Setup · Step 1 of 2
        </Badge>
        <h2 className="font-semibold text-foreground text-lg">
          New Deployment Analysis
        </h2>
        <p className="mt-1 text-muted-foreground text-sm">
          Provide context, then continue with AI Chat.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
          Repository URL
        </span>
        <div className="relative">
          <Github className="-translate-y-1/2 absolute top-1/2 left-3 size-4 text-muted-foreground" />
          <Input
            className="pl-9"
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="github.com/username/project"
            value={repoUrl}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
          Service Type
        </span>
        <Select onValueChange={setServiceType} value={serviceType}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SERVICE_TYPES.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
          Target Location
        </span>
        <Select onValueChange={setTargetLocation} value={targetLocation}>
          <SelectTrigger className="w-full">
            <Globe className="size-4 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TARGET_LOCATIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
          Monthly Budget (USD)
        </span>
        <div className="relative">
          <DollarSign className="-translate-y-1/2 absolute top-1/2 left-3 size-4 text-muted-foreground" />
          <Input
            className="pl-9"
            inputMode="numeric"
            onChange={(e) => setBudget(e.target.value)}
            placeholder="e.g. 30"
            value={budget}
          />
        </div>
      </div>

      <Button
        className="w-full bg-gradient-brand text-primary-foreground hover:opacity-90"
        size="lg"
      >
        Continue with AI Chat
        <ArrowRight className="size-4" />
      </Button>

      <div className="flex flex-col gap-1.5 border-border/50 border-t pt-4">
        <span className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
          Detected Stack
        </span>
        <div className="flex flex-wrap gap-1.5">
          {DETECTED_STACK.map((tech) => (
            <Badge className="font-mono text-[11px]" key={tech} variant="outline">
              {tech}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
