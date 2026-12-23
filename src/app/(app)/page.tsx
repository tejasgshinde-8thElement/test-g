import { requireSession } from "@/features/identity/server";

export default async function HomePage() {
  await requireSession();

  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold">Home</h1>
      <p className="text-muted-foreground">Welcome to test-g.</p>
    </div>
  );
}
