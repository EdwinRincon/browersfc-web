import type { MetadataRoute } from "next";

import { CLUB } from "@/config/club";

const ICON_SIZES = [72, 96, 128, 144, 152, 192, 384, 512];

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: CLUB.name,
    short_name: "Browers",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#3a0e5f",
    icons: ICON_SIZES.map((size) => ({
      src: `/icons/icon-${size}x${size}.png`,
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
  };
}
