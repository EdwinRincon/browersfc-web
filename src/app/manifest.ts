import type { MetadataRoute } from "next";

import { CLUB } from "@/config/club";

const ICON_SIZES = [192, 512];

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: CLUB.name,
    short_name: "Browers",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2a1259",
    icons: ICON_SIZES.map((size) => ({
      src: `/icons/icon-${size}x${size}.png`,
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
  };
}
