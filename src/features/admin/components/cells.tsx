import { Badge } from "@/components/ui/badge";

export function YesNoBadge({ value }: { value: boolean }) {
  return <Badge variant={value ? "default" : "outline"}>{value ? "Sí" : "No"}</Badge>;
}
