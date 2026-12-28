import Image from "next/image";
import type { ReactNode } from "react";

import { PageContainer } from "@/components/layout/container";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface AccessCardProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AccessCard({ title, description, children }: AccessCardProps) {
  return (
    <PageContainer>
      <Card className="mx-auto max-w-md">
        <CardHeader className="justify-items-center text-center">
          <Image src="/images/browers-brand.png" alt="" width={112} height={112} className="mb-2" />
          <CardTitle>
            <h1 className="display text-3xl text-primary">{title}</h1>
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">{children}</CardContent>
      </Card>
    </PageContainer>
  );
}
