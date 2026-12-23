import Link from "next/link";

import { StatusScreen } from "@/components/layout/status-screen";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <StatusScreen
      title="Page not found."
      action={
        <Button asChild>
          <Link href="/">Go to Home</Link>
        </Button>
      }
    />
  );
}
