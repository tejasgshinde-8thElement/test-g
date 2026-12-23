import { NavLinks } from "@/components/layout/nav-links";

export function SideNav() {
  return (
    <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-56 shrink-0 overflow-y-auto border-r border-border bg-card p-3 lg:block">
      <nav aria-label="Main">
        <NavLinks />
      </nav>
    </aside>
  );
}
