"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export function SuggestedActions() {
  const router = useRouter();

const suggestedActions = [
  {
    title: "💡 Architecture Advisor",
    label: "Get the best cloud stack based on your budget and region.",
    mode: "recommender",
  },
  {
    title: "🚀 Automated Deployment",
    label: "Generate blueprints and deploy directly from your GitHub.",
    mode: "deploying",
  },
];

  return (
    <div className="grid sm:grid-cols-2 gap-3 w-full max-w-2xl mx-auto mt-4">
      {suggestedActions.map((action, index) => (
        <motion.button
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 * index, duration: 0.4 }}
          onClick={() => {
            router.push(`/analysis?mode=${action.mode}`);
          }}
          className="flex flex-col text-left p-4 border rounded-xl hover:bg-muted/50 transition-colors shadow-sm bg-background"
        >
          <span className="font-semibold text-sm text-foreground">
            {action.title}
          </span>
          <span className="text-xs text-muted-foreground mt-1">
            {action.label}
          </span>
        </motion.button>
      ))}
    </div>
  );
}