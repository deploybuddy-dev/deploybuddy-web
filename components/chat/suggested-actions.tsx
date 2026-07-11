"use client";

import { motion } from "framer-motion";
import { CloudIcon, CpuIcon } from "lucide-react";
import { useState } from "react";
import { useActiveChat } from "@/hooks/use-active-chat";

export function SuggestedActions(_: {
  chatId?: string;
  selectedVisibilityType?: string;
  sendMessage?: unknown;
}) {
  const { setCurrentMode } = useActiveChat();
  const [isHidden, setIsHidden] = useState(false);

  const suggestedActions = [
    {
      icon: CpuIcon,
      title: "Architecture Advisor",
      label: "Get the best cloud stack based on your budget and region.",
      mode: "recommender",
    },
    {
      icon: CloudIcon,
      title: "Automated Deployment",
      label: "Generate blueprints and deploy directly from your GitHub.",
      mode: "deploying",
    },
  ];

  if (isHidden) {
    return null;
  }

  return (
    <div className="mx-auto mt-4 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
      {suggestedActions.map((action, index) => (
        <motion.button
          animate={{ opacity: 1, y: 0 }}
          className="group flex items-start gap-3 rounded-xl border bg-background p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-muted/40 hover:shadow-md"
          initial={{ opacity: 0, y: 10 }}
          key={action.mode}
          onClick={() => {
            setCurrentMode(action.mode);
            document.cookie = `chat-mode=${action.mode}; path=/; max-age=31536000`;
            setIsHidden(true);
          }}
          transition={{ delay: 0.05 * index, duration: 0.4 }}
          type="button"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <action.icon className="size-4" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-sm font-semibold text-foreground">{action.title}</span>
            <span className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {action.label}
            </span>
          </span>
        </motion.button>
      ))}
    </div>
  );
}
