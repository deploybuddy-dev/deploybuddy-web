import { AnalysisChatPreview } from "@/components/analysis/analysis-chat-preview";
import { DeploymentForm } from "@/components/analysis/deployment-form";
import { WorkspaceSidebar } from "@/components/analysis/workspace-sidebar";
import { WorkspaceTopbar } from "@/components/analysis/workspace-topbar";

// 1. Tambahkan kata "async" di sini
export default async function AnalysisPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // 2. Tambahkan kata "await" buat nunggu data URL-nya siap
  const resolvedSearchParams = await searchParams;
  
  // 3. Baru deh kita ambil nilai mode-nya
  const mode = (resolvedSearchParams?.mode as string) || "rekomendasi";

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