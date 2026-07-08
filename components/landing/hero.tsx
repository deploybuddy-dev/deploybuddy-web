import Link from "next/link";
import { Button } from "@/components/ui/button";

const STATS = [
  "No credit card required",
  "14+ providers",
  "Step-by-step deploy guides",
];

export function Hero() {
  return (
    <section className="mx-auto flex max-w-4xl flex-col items-center px-4 py-24 text-center md:py-32">
      <h1 className="text-balance font-semibold text-4xl tracking-tight md:text-6xl">
        Deploy smarter <span className="text-gradient-brand">with AI</span>.
      </h1>

      <p className="mt-6 max-w-2xl text-balance text-lg text-muted-foreground">
        Connect your repository, choose your service type and target region,
        then chat with DeployBuddy AI to get a practical deployment plan.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button
          asChild
          className="bg-gradient-brand text-primary-foreground hover:opacity-90"
          size="lg"
        >
          <Link href="/analysis">Start Deployment Analysis →</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/chat">View Demo</Link>
        </Button>
      </div>

      <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-muted-foreground text-sm">
        {STATS.map((stat) => (
          <li className="flex items-center gap-2" key={stat}>
            <span className="size-1 rounded-full bg-brand-from" />
            {stat}
          </li>
        ))}
      </ul>
    </section>
  );
}
