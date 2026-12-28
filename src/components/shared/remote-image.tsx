"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

interface RemoteImageProps extends Omit<ImageProps, "src" | "onError" | "unoptimized"> {
  /** URL typed by an administrator: any host, possibly broken. */
  src?: string;
  fallback: string;
}

/** Image from any host, replaced by a local one when it is missing or fails to load. */
export function RemoteImage({ src, fallback, alt, ...props }: RemoteImageProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const source = src && src !== failedSrc ? src : fallback;

  return (
    <Image
      {...props}
      src={source}
      alt={alt}
      // Optimizing arbitrary hosts would let anyone use this server as an image proxy
      unoptimized={source !== fallback}
      onError={() => setFailedSrc(src)}
    />
  );
}
