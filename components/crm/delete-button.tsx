"use client";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function DeleteButton({ action, label = "Delete", confirmMessage = "Are you sure? This cannot be undone." }: { action: () => Promise<{ error?: string } | void>; label?: string; confirmMessage?: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="danger"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (!confirm(confirmMessage)) return;
        start(async () => {
          const res = await action();
          if (res && typeof res === "object" && "error" in res && res.error) toast.error(res.error);
        });
      }}
    >
      {pending ? "Deleting..." : label}
    </Button>
  );
}
