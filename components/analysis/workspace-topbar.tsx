export function WorkspaceTopbar() {
  return (
    <div className="flex h-11 shrink-0 items-center justify-between border-border/50 border-b bg-card/40 px-4">
      <div className="flex items-center gap-2">
        <span className="size-2.5 rounded-full bg-red-500/70" />
        <span className="size-2.5 rounded-full bg-emerald-500/70" />
      </div>
      <span className="font-mono text-[11px] text-muted-foreground">
        app.deploybuddy.dev / new-analysis
      </span>
      <span className="rounded-md border border-border/50 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
        ⌘K
      </span>
    </div>
  );
}
