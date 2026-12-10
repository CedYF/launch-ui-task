"use client";

import { Film, ImageIcon, Play } from "lucide-react";
import type { MockMediaAsset } from "@/lib/mock/types";
import { cn } from "@/lib/utils";

interface MediaThumbnailProps {
  media: MockMediaAsset;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  showBadges?: boolean;
}

export function MediaThumbnail({ media, size = "md", className, showBadges = true }: MediaThumbnailProps) {
  const isCompact = size === "xs" || size === "sm";

  return (
    <div
      style={media.thumbnailUrl ? undefined : { background: media.previewGradient ?? "#1E293B" }}
      className={cn(
        "relative overflow-hidden select-none bg-muted text-white",
        size === "xs" && "size-8 rounded-md",
        size === "sm" && "size-11 rounded-md",
        size === "md" && "aspect-[4/5] w-full rounded-lg",
        size === "lg" && "aspect-[9/16] w-full rounded-lg",
        className,
      )}
    >
      {media.thumbnailUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={media.thumbnailUrl}
          alt={media.name}
          loading="lazy"
          className="size-full object-cover"
        />
      ) : null}

      {isCompact ? (
        media.kind === "video" ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20">
            <Play className="size-3.5 fill-white/95 text-white drop-shadow-xs" />
          </div>
        ) : null
      ) : (
        <>
          {/* Subtle top scrim so badges stay legible on bright photos */}
          {showBadges && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/45 to-transparent" />
          )}

          {showBadges && (
            <div className="pointer-events-none absolute inset-x-2 top-2 flex items-start justify-between gap-1">
              <span className="inline-flex items-center gap-1 rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-white backdrop-blur-xs">
                {media.kind === "video" ? <Film className="size-2.5" /> : <ImageIcon className="size-2.5" />}
                {media.aspectRatio}
              </span>
              {media.durationSec ? (
                <span className="rounded-md bg-black/55 px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums text-white backdrop-blur-xs">
                  0:{String(media.durationSec).padStart(2, "0")}
                </span>
              ) : null}
            </div>
          )}

          {media.kind === "video" && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="flex size-10 items-center justify-center rounded-full bg-black/45 ring-1 ring-white/40 backdrop-blur-xs shadow-sm">
                <Play className="ml-0.5 size-4 fill-white text-white" />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
