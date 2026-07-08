import { Send, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function AnalysisChatPreview() {
  return (
    <div className="flex w-full max-w-md flex-col rounded-2xl border border-border/50 bg-card shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between border-border/50 border-b px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-full bg-gradient-brand text-primary-foreground">
            <Sparkles className="size-3.5" />
          </span>
          <span className="font-medium text-foreground text-sm">
            DeployBuddy AI
          </span>
        </div>
        <span className="flex items-center gap-1.5 text-muted-foreground text-xs">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          online
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-5 py-5">
        <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-lg bg-gradient-to-br from-brand-from/90 to-brand-to/90 px-3.5 py-2 text-primary-foreground text-sm">
          Deploy Next.js + Golang for SEA, $30/mo budget. MVP, scalable later.
        </div>

        <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-lg border border-border/50 bg-secondary/60 px-3.5 py-3 text-sm">
          <p className="text-foreground">
            Recommended:{" "}
            <span className="font-medium text-brand-from">Vercel</span> +{" "}
            <span className="font-medium text-brand-from">Railway</span> +{" "}
            <span className="font-medium text-brand-to">Supabase</span> ·
            Singapore.
          </p>
          <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">
            est. $24–32/mo · 2 vCPU · 2 GB RAM
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 border-border/50 border-t px-4 py-3">
        <input
          className="flex-1 bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
          disabled
          placeholder="Describe your deployment goal, budget, traffic, provider pref…"
        />
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-primary-foreground">
          <Send className="size-3.5" />
        </span>
      </div>
    </div>
  );
}
