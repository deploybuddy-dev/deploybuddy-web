import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh w-screen items-center justify-center bg-sidebar p-4 md:p-8">
      <div className="flex w-full max-w-md flex-col rounded-2xl border border-border/40 bg-background p-8 md:p-12 shadow-xl">
        <Link
          className="mb-8 flex w-fit items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
          href="/"
        >
          <ArrowLeftIcon className="size-3.5" />
          Back
        </Link>
        <div className="flex w-full flex-col gap-10">
          <div className="flex flex-col gap-2">
            <BrandLogo className="mb-3 h-10 w-52" priority />
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
