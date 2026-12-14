"use client";

import { useEffect, useRef, useState } from "react";
import { hostelImage, srcSet } from "@/lib/hostelImages";
import { withBasePath } from "@/lib/paths";

type Props = {
  /** Key into the generated image manifest (the hostel's `image` field). */
  image: string | null | undefined;
  /** Rendered width hint for the browser, e.g. "(min-width: 768px) 33vw, 50vw". */
  sizes: string;
  /** Above-the-fold image: load immediately with high priority. */
  priority?: boolean;
  /** Tailwind object-position class, e.g. "object-[center_35%]". */
  position?: string;
  className?: string;
};

/**
 * Responsive hostel background: AVIF → WebP → JPEG with per-screen widths,
 * lazy-loaded unless `priority`, over a blurred placeholder that fades out.
 * Fills its positioned parent.
 */
export default function HostelPicture({ image, sizes, priority = false, position = "object-center", className = "" }: Props) {
  const data = hostelImage(image);
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  // The image may finish loading before hydration, when onLoad has already fired.
  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) setLoaded(true);
  }, []);

  if (!data) return null;
  const fallback = data.jpg[data.jpg.length - 1][1];

  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{
        backgroundColor: data.color,
        backgroundImage: `url("${data.blur}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <picture>
        <source type="image/avif" srcSet={srcSet(data.avif)} sizes={sizes} />
        <source type="image/webp" srcSet={srcSet(data.webp)} sizes={sizes} />
        <img
          ref={imgRef}
          src={withBasePath(fallback)}
          srcSet={srcSet(data.jpg)}
          sizes={sizes}
          width={data.width}
          height={data.height}
          alt=""
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          onLoad={() => setLoaded(true)}
          className={`h-full w-full object-cover transition-opacity duration-700 ease-calm ${position} ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      </picture>
    </span>
  );
}
