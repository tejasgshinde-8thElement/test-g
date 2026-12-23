import { requireSession } from "@/features/identity/server";

export default async function HomePage() {
  await requireSession();

  return (
    <div data-piece="home-content" className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Welcome to test-g</h1>
      <p className="max-w-prose text-muted-foreground">
        test-g finds businesses in Indian cities by category and keyword, then collects their
        contact details from each business&apos;s own website.
      </p>
    </div>
  );
}
