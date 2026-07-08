"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Github, Target, DollarSign, Server, Layers } from "lucide-react";

const SERVICE_TYPES = [
  { label: "Frontend Application", value: "frontend" },
  { label: "Backend API", value: "backend" },
  { label: "Fullstack Architecture", value: "fullstack" },
];

export function DeploymentForm({ mode = "recommender" }: { mode?: string }) {
  const [region, setRegion] = useState("");
  const [budget, setBudget] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [serviceType, setServiceType] = useState("");

  return (
    <div className="flex w-full max-w-md flex-col gap-6 rounded-2xl border border-white/10 bg-black/40 p-8 shadow-2xl backdrop-blur-xl">
      {/* Header Section */}
      <div>
        <Badge className="mb-3 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border-blue-500/20" variant="secondary">
          {mode === "deploying" ? "Direct Deployment" : "Architecture Advisor"}
        </Badge>
        <h2 className="font-semibold text-foreground text-2xl tracking-tight">
          {mode === "deploying" ? "Deployment Setup" : "Cloud Recommendation"}
        </h2>
        <p className="mt-2 text-muted-foreground text-sm leading-relaxed">
          {mode === "deploying" 
            ? "Configure your production pipeline to initiate automated deployment." 
            : "Define your project requirements to receive an optimized cloud infrastructure plan."}
        </p>
      </div>

      {/* Common Inputs */}
      <div className="space-y-4">
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 font-medium text-muted-foreground text-xs uppercase tracking-wider">
            <Target className="size-3.5" /> Target Region
          </label>
          <Input
            className="bg-black/20 border-white/10 text-white placeholder:text-white/30 focus:border-blue-500/50"
            onChange={(e) => setRegion(e.target.value)}
            placeholder="e.g., Singapore, Jakarta"
            value={region}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 font-medium text-muted-foreground text-xs uppercase tracking-wider">
            <DollarSign className="size-3.5" /> Monthly Budget (USD)
          </label>
          <Input
            type="number"
            className="bg-black/20 border-white/10 text-white placeholder:text-white/30 focus:border-blue-500/50"
            onChange={(e) => setBudget(e.target.value)}
            placeholder="e.g., 20"
            value={budget}
          />
        </div>

        {/* Deploying Specific Inputs */}
        {mode === "deploying" && (
          <>
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 font-medium text-muted-foreground text-xs uppercase tracking-wider">
                <Github className="size-3.5" /> Repository URL
              </label>
              <Input
                className="bg-black/20 border-white/10 text-white placeholder:text-white/30 focus:border-blue-500/50 pl-9"
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="github.com/username/repo"
                value={repoUrl}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 font-medium text-muted-foreground text-xs uppercase tracking-wider">
                <Layers className="size-3.5" /> Service Type
              </label>
              <Select onValueChange={setServiceType} value={serviceType}>
                <SelectTrigger className="bg-black/20 border-white/10 text-white focus:border-blue-500/50">
                  <SelectValue placeholder="Select application type" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-white/10 text-white">
                  {SERVICE_TYPES.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        )}
      </div>

      {/* Submit Button */}
      <button 
        className="mt-4 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
      >
        {mode === "deploying" ? "Initiate Deployment" : "Generate Strategy"}
      </button>
    </div>
  );
}