import { Badge } from "@/components/ui/badge";
import { MATCH_STATUS_LABELS } from "@/lib/labels";
import type { MatchStatus } from "@/types/api";

const VARIANTS = {
  scheduled: "secondary",
  in_progress: "default",
  completed: "outline",
  postponed: "outline",
  cancelled: "destructive",
} as const satisfies Record<MatchStatus, string>;

export function MatchStatusBadge({ status }: { status: MatchStatus }) {
  return <Badge variant={VARIANTS[status]}>{MATCH_STATUS_LABELS[status]}</Badge>;
}
