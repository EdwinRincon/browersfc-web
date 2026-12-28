"use client";

import { TriangleAlertIcon } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

import { Notice } from "./notice";

export interface ErrorPageProps {
  error: Error & { digest?: string };
  retry: () => void;
}

export function ErrorNotice({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Notice
      icon={TriangleAlertIcon}
      title="Algo ha salido mal"
      description="No hemos podido cargar esta página."
    >
      <Button onClick={retry}>Reintentar</Button>
    </Notice>
  );
}
