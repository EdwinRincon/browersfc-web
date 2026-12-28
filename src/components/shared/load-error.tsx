import { CloudOffIcon } from "lucide-react";

import { Notice } from "./notice";

export function LoadError() {
  return (
    <Notice
      icon={CloudOffIcon}
      title="No se ha podido cargar esta sección"
      description="El servidor no responde. Inténtalo de nuevo en unos minutos."
    />
  );
}
