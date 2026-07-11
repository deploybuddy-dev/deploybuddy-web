"use client";

import { useSearchParams } from "next/navigation";
import { AnalysisChatPreview } from "@/components/analysis/analysis-chat-preview";
import { DeploymentForm } from "@/components/analysis/deployment-form";
import { WorkspaceSidebar } from "@/components/analysis/workspace-sidebar";
import { WorkspaceTopbar } from "@/components/analysis/workspace-topbar";

export function AnalysisWorkspace() {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") || "rekomendasi";

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#0A0A10] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#1A1A2E] via-[#0A0A10] to-[#0A0A10] text-white">
      <WorkspaceSidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <WorkspaceTopbar />

        <div className="flex flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-4 py-8 md:flex-row md:items-start md:justify-center">
          <DeploymentForm mode={mode} />
          <AnalysisChatPreview />
        </div>
      </div>
    </div>
  );
}

