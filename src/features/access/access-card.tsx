import Image from "next/image";
import type { ReactNode } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface AccessCardProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AccessCard({ title, description, children }: AccessCardProps) {
  return (
    <Card className="mx-auto my-8 max-w-md">
      <CardHeader className="justify-items-center text-center">
        <Image
          src="/images/club-shirt.jpg"
          alt=""
          width={112}
          height={112}
          className="mb-4 rounded-xl shadow-lg"
        />
        <CardTitle>
          <h1 className="text-xl">{title}</h1>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}
