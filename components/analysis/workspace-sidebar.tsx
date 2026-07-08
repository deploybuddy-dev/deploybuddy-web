"use client";

import {
  BarChart3,
  FileText,
  FolderKanban,
  LayoutGrid,
  MessageSquare,
  Settings,
  Sparkles,
  Waypoints,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import Image from "next/image";

const NAV_ITEMS = [
  { active: true, href: "/analysis", icon: Sparkles, label: "New Analysis" },
  { href: "/analysis/projects", icon: FolderKanban, label: "Projects" },
  { href: "/chat", icon: MessageSquare, label: "AI Chat" },
  {
    href: "/analysis/architecture",
    icon: LayoutGrid,
    label: "Architecture Advisor",
  },
  {
    href: "/analysis/providers",
    icon: Waypoints,
    label: "Provider Comparison",
  },
  { href: "/analysis/cost", icon: BarChart3, label: "Cost Estimator" },
  { href: "/analysis/guide", icon: FileText, label: "Deployment Guide" },
  { href: "/analysis/settings", icon: Settings, label: "Settings" },
];

export function WorkspaceSidebar() {
  return (
    <aside className="hidden w-56 shrink-0 flex-col gap-1 border-border/50 border-r bg-sidebar px-3 py-4 md:flex">
     <Link className="mb-4 flex items-center px-2" href="/">
  <img 
    src="/images/logo.png" 
    alt="DeployBuddy Logo" 
    width="180" 
    height="40" 
    style={{ objectFit: 'contain' }}
  />
</Link>

      {NAV_ITEMS.map((item) => (
        <Link
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
            item.active
              ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
              : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
          )}
          href={item.href}
          key={item.label}
        >
          <item.icon className="size-4 shrink-0" />
          {item.label}
        </Link>
      ))}
    </aside>
  );
}
