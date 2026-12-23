import Link from "next/link";
import { Home } from "lucide-react";

export function SideNav() {
  return (
    <nav aria-label="Main" className="w-56 shrink-0 border-r border-border bg-card p-3">
      <ul className="space-y-1">
        <li>
          <Link
            href="/"
            aria-current="page"
            className="flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm font-medium text-foreground"
          >
            <Home className="size-4" />
            Home
          </Link>
        </li>
      </ul>
    </nav>
  );
}
