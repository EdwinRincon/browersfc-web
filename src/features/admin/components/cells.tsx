import { Badge } from "@/components/ui/badge";

export function ColorSwatch({ color }: { color: string }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-xs">
      <span aria-hidden className="size-4 rounded-full border" style={{ backgroundColor: color }} />
      {color}
    </span>
  );
}

export function YesNoBadge({ value }: { value: boolean }) {
  return <Badge variant={value ? "default" : "outline"}>{value ? "Sí" : "No"}</Badge>;
}
