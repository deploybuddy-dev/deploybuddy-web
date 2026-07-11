"use client";

import {
  CloudCogIcon,
  ConstructionIcon,
  RocketIcon,
  SparklesIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const AVAILABLE_PROVIDERS = [
  "Vercel",
  "Netlify",
  "Render",
  "Railway",
  "Neon",
  "Supabase",
  "Modal",
];

const COMING_SOON_PROVIDERS = [
  "AWS",
  "Microsoft Azure",
  "Google Cloud",
  "Hugging Face",
  "Replicate",
  "MongoDB",
];

const COMING_SOON_FEATURES = [
  "deployment monitoring and live logs",
  "rollback and recovery workflows",
  "managed secret storage",
  "team collaboration",
  "cost monitoring and alerts",
];

export function MvpNoticeDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-0 sm:max-w-xl">
        <div className="border-b border-border/50 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent px-5 pb-5 pt-6 sm:px-6">
          <DialogHeader>
            <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <RocketIcon className="size-5" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <DialogTitle className="text-lg">Welcome to DeployBuddy</DialogTitle>
              <Badge className="border-primary/20 bg-primary/10 text-primary" variant="outline">
                MVP
              </Badge>
            </div>
            <DialogDescription className="max-w-lg text-left text-xs leading-relaxed">
              DeployBuddy is an early MVP for AI-assisted architecture advice,
              Blueprint generation, environment configuration, and automated
              deployment from one chat workflow.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="space-y-4 px-5 sm:px-6">
          <section className="rounded-xl border border-border/60 bg-muted/20 p-3.5">
            <div className="mb-2.5 flex items-center gap-2 text-xs font-medium">
              <CloudCogIcon className="size-4 text-primary" />
              Available in this MVP
            </div>
            <div className="flex flex-wrap gap-1.5">
              {AVAILABLE_PROVIDERS.map((provider) => (
                <Badge key={provider} variant="secondary">
                  {provider}
                </Badge>
              ))}
            </div>
            <p className="mt-2.5 text-[10px] leading-relaxed text-muted-foreground">
              Provider APIs can change. Review the generated Blueprint and use
              dry-run mode before a real deployment whenever possible.
            </p>
          </section>

          <section className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3.5">
            <div className="mb-2.5 flex items-center gap-2 text-xs font-medium text-amber-950 dark:text-amber-100">
              <ConstructionIcon className="size-4" />
              Coming soon
            </div>
            <div className="flex flex-wrap gap-1.5">
              {COMING_SOON_PROVIDERS.map((provider) => (
                <Badge
                  className="border-amber-500/20 bg-background/70 text-foreground"
                  key={provider}
                  variant="outline"
                >
                  {provider}
                </Badge>
              ))}
            </div>
            <p className="mt-2.5 text-[10px] leading-relaxed text-muted-foreground">
              Supporting features are also planned, including {COMING_SOON_FEATURES.join(", ")}.
            </p>
          </section>

          <div className="flex items-start gap-2.5 rounded-xl border border-blue-500/20 bg-blue-500/10 p-3 text-[10px] leading-relaxed text-muted-foreground">
            <SparklesIcon className="mt-0.5 size-3.5 shrink-0 text-blue-600 dark:text-blue-300" />
            <p>
              This MVP may still have limitations. Do not paste provider or
              application secrets into regular chat messages; enter them only
              in the dedicated deployment fields.
            </p>
          </div>
        </div>

        <DialogFooter className="px-5 pb-5 sm:px-6 sm:pb-6">
          <DialogClose asChild>
            <Button className="w-full sm:w-auto" type="button">
              Continue to DeployBuddy
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
