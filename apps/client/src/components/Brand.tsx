"use client";

import Link from "next/link";

export const Brand = () => {
  return (
    <Link
      href="/"
      aria-label="sukh loves simer — love you forever"
      className="group relative inline-flex items-center gap-2 select-none rounded-full px-3 py-2 my-3 glass transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_10px_35px_rgba(0,0,0,0.18)]"
    >
      {/* Shine sweep */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-px overflow-hidden rounded-full"
      >
        {/* Mobile: gentle always-on shine; Desktop: stronger on hover */}
        <span className="absolute inset-y-0 -left-2 w-1/3 -skew-x-12 bg-white/25 dark:bg-white/15 blur-sm opacity-40 sm:opacity-0 sm:group-hover:opacity-100 animate-[brand-shine_3s_ease-out]" />
      </span>

      {/* Brand text with animated heart and tagline (optimized for mobile) */}
      <span className="text-sm sm:text-base font-semibold tracking-tight leading-none inline-flex items-center">
        <span className="bg-gradient-to-r from-primary via-emerald-400 to-emerald-500 bg-clip-text text-transparent">
          sukh
        </span>

        <span className="relative inline-flex items-center justify-center mx-1 sm:mx-1.5">
          {/* Halo: subtle on mobile, enhanced on desktop hover */}
          <span className="absolute inset-0 rounded-full blur-sm sm:blur-md bg-gradient-to-br from-primary/40 sm:from-primary/50 to-accent/40 sm:to-accent/50 opacity-60 sm:opacity-70 sm:group-hover:opacity-100 transition-opacity" />
          <span className="relative leading-none will-change-transform animate-[brand-heart-shimmer_8s_ease-in-out_infinite] sm:animate-[brand-heart-shimmer_6s_ease-in-out_infinite] sm:group-hover:animate-[brand-heart-shimmer_2s_ease-in-out_infinite] drop-shadow-[0_0_6px_rgba(244,63,94,0.25)] sm:drop-shadow-[0_0_8px_rgba(244,63,94,0.35)] text-[14px] sm:text-[18px]">
            ❤️
          </span>
        </span>

        <span className="bg-gradient-to-r from-emerald-400 to-primary bg-clip-text text-transparent">
          simer
        </span>

        {/* Tagline (beautifully compact on mobile, elegant on desktop) */}
        <span className="ml-1.5 sm:ml-2 inline-flex items-center text-[10px] sm:text-xs font-medium tracking-wider text-foreground/50 sm:text-foreground/60 group-hover:text-foreground/80 transition-all duration-300">
          <span className="hidden sm:inline mx-1 opacity-50">•</span>
          <span className="bg-gradient-to-r from-rose-400 via-pink-400 to-fuchsia-400 bg-clip-text text-transparent font-semibold group-hover:animate-pulse">
            love you forever
          </span>
        </span>
      </span>
    </Link>
  );
};
