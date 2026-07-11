import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
      <div className="text-center max-w-xl mx-auto space-y-6">
        <BrandLogo className="mx-auto h-16 w-72 sm:h-20 sm:w-96" priority />
        <h1 className="text-5xl font-extrabold tracking-tight text-foreground">
          Your AI deployment copilot
        </h1>
        <p className="text-xl text-muted-foreground">
          Your intelligent deployment assistant. Streamline your workflow with AI.
        </p>
        <div className="flex items-center justify-center gap-4 pt-4">
          <Button asChild size="lg" className="bg-foreground text-background hover:bg-foreground/90">
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/register">Sign up</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
