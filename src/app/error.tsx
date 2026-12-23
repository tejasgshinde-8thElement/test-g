"use client";

import { StatusScreen } from "@/components/layout/status-screen";
import { Button } from "@/components/ui/button";
import { GENERIC_ERROR_MESSAGE } from "@/lib/errors";

// Shows only the friendly message: never the error text or digest.
export default function Error({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <StatusScreen
      title={GENERIC_ERROR_MESSAGE}
      action={
        <Button type="button" onClick={() => retry()}>
          Try again
        </Button>
      }
    />
  );
}
