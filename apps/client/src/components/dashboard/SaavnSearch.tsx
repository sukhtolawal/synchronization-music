"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Keyboard, Music2, Search as SearchIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCanMutate, useGlobalStore } from "@/store/global";
import { sendWSRequest } from "@/utils/ws";
import { ClientActionEnum } from "@beatsync/shared";
import { toast } from "sonner";

type SaavnImage = { quality: string; url: string };

type SaavnArtist = {
  id: string;
  name: string;
  role?: string;
  image?: SaavnImage[];
  type?: string;
  url?: string;
};

type SaavnSong = {
  id: string;
  name: string; // title
  duration: number; // seconds
  url: string; // page url
  image: SaavnImage[];
  album?: { id: string; name: string; url: string };
  artists: { primary: SaavnArtist[]; featured: SaavnArtist[]; all: SaavnArtist[] };
  downloadUrl?: Array<{ quality: string; url: string }>;
};

// Lowkey backend response (typed to avoid any)
type LowkeyArtist = { id?: string; _id?: string; name?: string; title?: string } | string;
type LowkeyAlbum =
  | { id?: string; albumId?: string; name?: string; title?: string; url?: string; albumUrl?: string }
  | string;
type LowkeyImage = { quality?: string; url?: string };
type LowkeyDownload = { quality?: string; url?: string };
type LowkeySong = {
  id?: string;
  songId?: string;
  _id?: string;
  name?: string;
  title?: string;
  duration?: number | string;
  durationSeconds?: number | string;
  durationMs?: number | string;
  ms?: number | string;
  image?: LowkeyImage[];
  images?: LowkeyImage[];
  thumbnail?: LowkeyImage[];
  cover?: LowkeyImage[];
  album?: LowkeyAlbum;
  albumTitle?: string;
  artists?: LowkeyArtist[];
  primaryArtists?: LowkeyArtist[] | string;
  singers?: string;
  downloadUrl?: LowkeyDownload[];
  streamUrl?: string;
  url?: string;
  pageUrl?: string;
  hq?: string;
  highQualityUrl?: string;
  lq?: string;
  lowQualityUrl?: string;
};
type LowkeySongsContainer = LowkeySong[] | { results?: LowkeySong[] };
type LowkeySearchResponse = {
  songs?: LowkeySongsContainer;
  data?: { songs?: LowkeySongsContainer };
  success?: boolean;
};

// Saavn details response (by ID)
type SaavnDetailsDownload = { quality: string; url: string };
type SaavnDetailsArtist = { id: string; name: string; role?: string; image?: SaavnImage[]; type?: string; url?: string };
type SaavnDetailsItem = {
  id: string;
  name: string;
  duration: number;
  url?: string;
  album?: { id: string; name: string; url?: string };
  artists?: { primary?: SaavnDetailsArtist[]; featured?: SaavnDetailsArtist[]; all?: SaavnDetailsArtist[] };
  downloadUrl?: SaavnDetailsDownload[];
};
type SaavnDetailsResponse = { success: boolean; data: SaavnDetailsItem[] };

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function SaavnSearch() {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  // Lowkey API does not paginate via page/limit; keep a page state no-op for minimal refactor
  const [page, setPage] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SaavnSong[]>([]);
  // total not needed with Lowkey API

  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const canMutate = useCanMutate();
  const socket = useGlobalStore((s) => s.socket);

  // debounce
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(t);
  }, [query]);

  // reset when query changes
  useEffect(() => {
    setPage(0);
    setResults([]);
  }, [debounced]);

  // fetch on query/page
  useEffect(() => {
    let abort = false;
    const run = async () => {
      if (!debounced) return;
      setIsLoading(true);
      setError(null);
      try {
        // Lowkey backend endpoint
        const url = `https://lowkey-backend.vercel.app/api/search?query=${encodeURIComponent(
          debounced
        )}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const raw: LowkeySearchResponse = await res.json();
        if (abort) return;

        // Extract songs array from various possible shapes
        const songsContainer: LowkeySongsContainer = (raw?.songs ?? raw?.data?.songs ?? []) as LowkeySongsContainer;
        const songsRaw: LowkeySong[] = Array.isArray(songsContainer)
          ? songsContainer
          : Array.isArray(songsContainer?.results)
          ? (songsContainer.results as LowkeySong[])
          : [];

        // Map incoming songs into SaavnSong-compatible objects used by UI/handleSelect
        const mapped: SaavnSong[] = songsRaw.map((s: LowkeySong) => {
          // Try common field aliases
          const id: string = String(s.id ?? s.songId ?? s._id ?? crypto.randomUUID());
          const title: string = String(s.name ?? s.title ?? "Unknown Title");
          // Duration may be seconds, ms, or string; normalize to seconds number
          let durationSec = Number(s.duration ?? s.durationSeconds ?? 0);
          if (!Number.isFinite(durationSec) || durationSec === 0) {
            const ms = Number(s.durationMs ?? s.ms ?? 0);
            if (Number.isFinite(ms) && ms > 0) durationSec = Math.round(ms / 1000);
          }
          const imageCandidates = (s.image ?? s.images ?? s.thumbnail ?? s.cover ?? []) as LowkeyImage[];
          const image: SaavnImage[] = Array.isArray(imageCandidates)
            ? imageCandidates.map((im) => ({ quality: String(im.quality ?? ""), url: String(im.url ?? "") }))
            : [];
          // Album: Lowkey provides album as string sometimes
          const album = (() => {
            const a = s.album ?? s.albumTitle;
            if (!a) return undefined;
            if (typeof a === "string")
              return { id: "", name: a as string, url: "" } as const;
            const ao = a as { id?: unknown; albumId?: unknown; name?: unknown; title?: unknown; url?: unknown; albumUrl?: unknown };
            return {
              id: String(ao.id ?? ao.albumId ?? ""),
              name: String(ao.name ?? ao.title ?? ""),
              url: String(ao.url ?? ao.albumUrl ?? ""),
            };
          })();
          // Artists: support array, or CSV strings in primaryArtists/singers
          const primaryArtists: SaavnArtist[] = (() => {
            if (Array.isArray(s.artists)) {
              return s.artists.map((a) =>
                typeof a === "string"
                  ? ({ id: a, name: a } as SaavnArtist)
                  : ({ id: String(a.id ?? a._id ?? a.name), name: String(a.name ?? a.title ?? "") } as SaavnArtist)
              );
            }
            if (Array.isArray(s.primaryArtists)) {
              return s.primaryArtists.map((a) =>
                typeof a === "string"
                  ? ({ id: a, name: a } as SaavnArtist)
                  : ({ id: String(a.id ?? a.name), name: String(a.name ?? "") })
              );
            }
            const csv = (s.primaryArtists ?? s.singers ?? "").toString();
            if (csv) {
              return csv
                .split(",")
                .map((x: string) => x.trim())
                .filter(Boolean)
                .map((name: string) => ({ id: name, name } as SaavnArtist));
            }
            return [];
          })();
          const artists = { primary: primaryArtists, featured: [], all: primaryArtists };

        	// Download URLs: Lowkey may return `downloadUrl` or streamUrl/hq/lq
          const downloadUrlArr: Array<{ quality: string; url: string }> = [];
          const pushIfUrl = (u: unknown, q: string) => {
            if (typeof u === "string" && u) downloadUrlArr.push({ quality: q, url: u });
          };
          if (Array.isArray(s.downloadUrl)) {
            s.downloadUrl.forEach((d) => {
              const url = d?.url ? String(d.url) : "";
              const quality = String(d?.quality ?? "unknown");
              if (url) downloadUrlArr.push({ quality, url });
            });
          } else {
            // Common fields
            pushIfUrl(s.streamUrl ?? s.url, "160kbps");
            pushIfUrl(s.hq ?? s.highQualityUrl, "320kbps");
            pushIfUrl(s.lq ?? s.lowQualityUrl, "96kbps");
          }

          return {
            id,
            name: title,
            duration: Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 0,
            url: String(s.pageUrl ?? s.url ?? ""),
            image: Array.isArray(image) ? image : [],
            album,
            artists,
            downloadUrl: downloadUrlArr.length ? downloadUrlArr : undefined,
          } as SaavnSong;
        });

        // Lowkey search returns whole set in one go; treat as a single page
        setResults((prev) => (page === 0 ? mapped : [...prev, ...mapped]));
      } catch (e: unknown) {
        if (!abort) {
          const message = e instanceof Error ? e.message : "Failed to fetch results";
          setError(message);
        }
      } finally {
        if (!abort) setIsLoading(false);
      }
    };
    run();
    return () => {
      abort = true;
    };
  }, [debounced, page]);

  // Lowkey search is non-paginated; no more pages once we fill current results
  const hasMore = useMemo(() => false, []);

  const handleSelect = async (song: SaavnSong) => {
    if (!canMutate) return;
    if (!socket) {
      toast.error("Not connected to server");
      return;
    }
    // Always resolve via saavn.dev by song ID (Lowkey doesn't provide playable URLs reliably)
    let urls: Array<{ quality: string; url: string }> = [];
    try {
      const res = await fetch(`https://saavn.dev/api/songs/${encodeURIComponent(song.id)}`);
      if (res.ok) {
        const details: SaavnDetailsResponse = await res.json();
        const item = Array.isArray(details.data) ? details.data[0] : undefined;
        if (item?.downloadUrl && item.downloadUrl.length) {
          urls = item.downloadUrl.map((d) => ({ quality: d.quality, url: d.url }));
        }
      }
    } catch (err) {
      console.warn("Failed to fetch saavn details for id", song.id, err);
    }
    // Prefer 320kbps, then 160, 96, 48, else last
    const pref = ["320kbps", "160kbps", "96kbps", "48kbps", "12kbps"];
    let chosen: string | undefined;
    for (const p of pref) {
      const hit = urls.find((u) => u.quality === p)?.url;
      if (hit) {
        chosen = hit;
        break;
      }
    }
    if (!chosen && urls.length > 0) chosen = urls[urls.length - 1]?.url;
    if (!chosen) {
      toast.error("No downloadable stream url found for this track");
      return;
    }
    const primary = song.artists?.primary?.map((a) => a.name).join(", ") || "";
    const trackName = primary ? `${song.name} — ${primary}` : song.name;
    sendWSRequest({
      ws: socket,
      request: {
        type: ClientActionEnum.enum.STREAM_MUSIC,
        url: chosen,
        trackName,
      },
    });
    toast.success("Added to queue");
    // Keep results visible or clear input; clearing for now for quick follow-ups
    setQuery("");
  };

  return (
    <div className="relative w-full">
      {/* Search input */}
      <div className="relative group">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 flex items-center justify-center">
          <SearchIcon className="size-4 text-foreground/60 group-focus-within:text-foreground transition-colors" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search songs on Saavn…"
          className={cn(
            "w-full h-10 pl-10 pr-24 border border-white/15 rounded-lg text-sm sm:text-base font-normal transition-all duration-200 focus:outline-none truncate",
            "bg-white/10 hover:bg-white/15 focus:bg-white/15 focus:ring-2 focus:ring-white/60 text-foreground placeholder:text-foreground/50"
          )}
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-foreground/60 hidden sm:flex items-center gap-1 select-none">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-white/15 bg-white/10 font-mono">Enter</span>
          <span className="opacity-70">to search</span>
        </div>
      </div>

      {/* Results */}
      <AnimatePresence>
        {debounced && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="mt-3 w-full bg-white/10 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="sticky top-0 z-10 bg-white/10 backdrop-blur-2xl border-b border-white/10 px-3 py-2 flex items-center gap-2 text-xs text-foreground/70">
              <Music2 className="size-4" />
              <span>Saavn search results</span>
              <span className="ml-auto text-foreground/50 flex items-center gap-1">
                <Keyboard className="size-3.5" /> Use keyword to search
              </span>
            </div>

            <div ref={listRef} className="max-h-[60vh] overflow-y-auto p-1.5">
              {isLoading && results.length === 0 && (
                <div className="px-3 py-6 text-center text-xs text-neutral-400">
                  Searching…
                </div>
              )}
              {error && (
                <div className="px-3 py-6 text-center text-xs text-red-400">{error}</div>
              )}
              {!isLoading && !error && results.length === 0 && (
                <div className="px-3 py-6 text-center text-xs text-neutral-400">
                  No results
                </div>
              )}

              <div className="space-y-1.5">
                {results.map((song) => {
                  const primary = song.artists?.primary?.map((a) => a.name).join(", ") || "Unknown Artist";
                  return (
                    <div
                      key={song.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelect(song)}
                      className={cn(
                        "px-2.5 py-2 rounded-md transition-colors select-none flex items-center gap-3",
                        canMutate ? "cursor-pointer hover:bg-neutral-800" : "opacity-60 cursor-not-allowed",
                        "text-neutral-200"
                      )}
                    >
                      <div className="w-10 h-10 rounded bg-neutral-800 flex items-center justify-center text-neutral-400">
                        <Music2 className="size-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs sm:text-sm truncate text-white">{song.name}</div>
                        <div className="text-[10px] text-neutral-400 mt-0.5 truncate">
                          {primary}
                          {song.album?.name ? ` • ${song.album.name}` : ""}
                        </div>
                      </div>
                      <div className="text-[10px] text-neutral-400">{formatDuration(song.duration)}</div>
                    </div>
                  );
                })}
              </div>

              {hasMore && (
                <div className="p-2">
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={isLoading}
                    className={cn(
                      "w-full justify-center text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800 transition-all duration-200 h-8 text-xs font-normal cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
                      "rounded-md border border-white/10"
                    )}
                  >
                    {isLoading ? "Loading…" : "Show more results"}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
