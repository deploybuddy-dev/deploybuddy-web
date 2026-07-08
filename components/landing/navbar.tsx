import Link from "next/link";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "#product", label: "Product" },
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#providers", label: "Providers" },
  { href: "#keys", label: "Keys" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-border/40 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
        <Link className="flex items-center gap-2" href="/">
          <span className="flex size-7 items-center justify-center rounded-full bg-gradient-brand font-semibold text-primary-foreground text-sm">
            D
          </span>
          <span className="font-semibold text-foreground">DeployBuddy</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              className="text-muted-foreground text-sm transition-colors hover:text-foreground"
              href={link.href}
              key={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <Button asChild className="bg-gradient-brand text-primary-foreground hover:opacity-90">
          <Link href="/chat">Get Started</Link>
        </Button>
      </div>
    </header>
  );
}
