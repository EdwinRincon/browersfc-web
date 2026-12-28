"use client";

import { PageContainer } from "@/components/layout/container";
import { ErrorNotice, type ErrorPageProps } from "@/components/shared/error-notice";

export default function SiteError(props: ErrorPageProps) {
  return (
    <PageContainer>
      <ErrorNotice {...props} />
    </PageContainer>
  );
}
