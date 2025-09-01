"use client";

import * as SliderPrimitive from "@radix-ui/react-slider";
import * as React from "react";

import { cn } from "@/lib/utils";

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root>) {
  const _values = React.useMemo(
    () =>
      Array.isArray(value)
        ? value
        : Array.isArray(defaultValue)
        ? defaultValue
        : [min, max],
    [value, defaultValue, min, max]
  );

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-80 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col group",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className={cn(
          // Spotify-like track
          "relative grow rounded-full data-[orientation=horizontal]:h-1 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5",
          "bg-[#535353]",
          "before:absolute before:content-[''] before:inset-y-[-8px] before:left-0 before:right-0 cursor-pointer"
        )}
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className={cn(
            // Spotify green range
            "absolute rounded-full data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full",
            "bg-[#1DB954]"
          )}
        />
      </SliderPrimitive.Track>
      {Array.from({ length: _values.length }, (_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          className={cn(
            "cursor-pointer block size-3 shrink-0 rounded-full border shadow-sm focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0",
            // Spotify-style thumb (white, always visible with subtle hover)
            "border-[#FFFFFF] bg-[#FFFFFF] opacity-100 hover:scale-110 transition-transform"
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
