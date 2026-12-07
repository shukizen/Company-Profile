"use client";

import { useEffect, useRef, useState } from "react";

interface ShimmerImageProps {
  src: string;
  alt?: string;
  width: number;
  height: number;
  ariaHidden?: boolean;
}

export function ShimmerImage({
  src,
  alt = "",
  width,
  height,
  ariaHidden,
}: ShimmerImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (failed) {
    return (
      <div className="jcp-img-fallback" aria-hidden={ariaHidden || undefined}>
        <span>Pratinjau belum tersedia</span>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      aria-hidden={ariaHidden || undefined}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={`jcp-shimmer-img${loaded ? " is-loaded" : ""}`}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
    />
  );
}
