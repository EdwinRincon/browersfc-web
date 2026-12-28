"use client";

import { KeyRoundIcon } from "lucide-react";
import { useState, useTransition } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { ActionResult } from "@/features/admin/action-result";

interface PasskeyButtonProps {
  label: string;
  /** Redirects when it succeeds. */
  run: () => Promise<ActionResult>;
}

/** Main button of a page whose only purpose is to use or create a passkey. */
export function PasskeyButton({ label, run }: PasskeyButtonProps) {
  const [message, setMessage] = useState<string>();
  const [isPending, startTransition] = useTransition();

  const start = () =>
    startTransition(async () => {
      setMessage(undefined);
      const result = await run();
      if (result && !result.ok) setMessage(result.message);
    });

  return (
    <>
      {message && (
        <Alert variant="destructive">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}
      <Button size="lg" className="w-full" disabled={isPending} onClick={start}>
        {isPending ? <Spinner /> : <KeyRoundIcon data-icon="inline-start" />}
        {label}
      </Button>
    </>
  );
}
