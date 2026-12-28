import { CalendarDaysIcon } from "lucide-react";

import { Notice } from "@/components/shared/notice";

export function NoSeasonNotice() {
  return (
    <Notice
      icon={CalendarDaysIcon}
      title="Todavía no hay temporadas"
      description="Crea la primera en Temporadas."
    />
  );
}
