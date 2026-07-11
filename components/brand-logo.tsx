import { cn } from "@/lib/utils";

const PUBLIC_BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function BrandLogo({
  className,
  priority = false,
  variant = "wordmark",
}: {
  className?: string;
  priority?: boolean;
  variant?: "icon" | "wordmark";
}) {
  if (variant === "icon") {
    return (
      <span
        className={cn(
          "relative block size-8 shrink-0 overflow-hidden rounded-lg",
          className
        )}
      >
        <img
          alt="DeployBuddy"
          className="absolute inset-0 size-full scale-[1.75] object-cover mix-blend-multiply dark:invert dark:mix-blend-screen"
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          src={`${PUBLIC_BASE_PATH}/icon.png`}
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "relative block h-8 w-40 shrink-0 overflow-hidden",
        className
      )}
    >
      <img
        alt="DeployBuddy"
        className="absolute inset-0 size-full object-cover mix-blend-multiply dark:invert dark:mix-blend-screen"
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        src={`${PUBLIC_BASE_PATH}/logo.png`}
      />
    </span>
  );
}
