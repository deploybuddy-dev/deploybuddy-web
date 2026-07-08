import { AnalysisChatPreview } from "@/components/analysis/analysis-chat-preview";
import { DeploymentForm } from "@/components/analysis/deployment-form";
import { WorkspaceSidebar } from "@/components/analysis/workspace-sidebar";
import { WorkspaceTopbar } from "@/components/analysis/workspace-topbar";

export default function AnalysisPage() {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background">
      <WorkspaceSidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <WorkspaceTopbar />

        <div className="flex flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-4 py-8 md:flex-row md:items-start md:justify-center">
          <DeploymentForm />
          <AnalysisChatPreview />
        </div>
      </div>
    </div>
  );
}
