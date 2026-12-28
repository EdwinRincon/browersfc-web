"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { setCurrentSeason } from "./actions";

export function SetCurrentButton({ seasonId }: { seasonId: number }) {
  const [isPending, startTransition] = useTransition();

  const setCurrent = () =>
    startTransition(async () => {
      const result = await setCurrentSeason(seasonId);
      if (result.ok) {
        toast.success("Temporada actual cambiada");
      } else {
        toast.error(result.message);
      }
    });

  return (
    <Button variant="outline" size="sm" disabled={isPending} onClick={setCurrent}>
      Marcar como actual
    </Button>
  );
}
