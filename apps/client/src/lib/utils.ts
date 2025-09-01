import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { R2_AUDIO_FILE_NAME_DELIMITER } from "@beatsync/shared";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format time in seconds to MM:SS format
 */
export function formatTime(seconds: number): string {
  if (!seconds || isNaN(seconds)) return "00:00";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
    .toString()
    .padStart(2, "0")}`;
}

export const trimFileName = (fileName: string) => {
  // Remove file extensions like .mp3, .wav, etc.
  return fileName.replace(/\.[^/.]+$/, "");
};

export const extractFileNameFromUrl = (url: string) => {
  try {
    // Unwrap proxy endpoint: /proxy-audio?src=<encoded original url>
    if (url.includes("/proxy-audio?")) {
      const query = url.includes("?") ? url.split("?")[1] : "";
      const params = new URLSearchParams(query);
      const srcParam = params.get("src");
      if (srcParam) {
        // Replace url with the original source to extract a readable name below
        url = decodeURIComponent(srcParam);
      }
    }

    // Try to extract a filename hint from common query params
    // e.g., ?filename=Song.mp3, ?name=Track.m4a, or S3-style
    // ?response-content-disposition=attachment%3B%20filename%3DSong.mp3
    const tryQueryFilename = (u: string): string | null => {
      try {
        const hasScheme = /^https?:\/\//i.test(u);
        const parsed = new URL(u, hasScheme ? undefined : "http://local");
        const qp = parsed.searchParams;

        // Direct filename params
        const directKeys = ["filename", "file", "name", "title"]; // in priority order
        for (const k of directKeys) {
          const v = qp.get(k);
          if (v) return trimFileName(decodeURIComponent(v));
        }

        // Content-disposition style param
        const rcd = qp.get("response-content-disposition") || qp.get("content-disposition");
        if (rcd) {
          const disp = decodeURIComponent(rcd);
          // Try RFC 5987 filename*=UTF-8''...
          let m = disp.match(/filename\*\s*=\s*(?:UTF-8''|"?)?([^;\"]+)/i);
          if (m && m[1]) {
            return trimFileName(decodeURIComponent(m[1].replace(/^"|"$/g, "")));
          }
          // Fallback to filename="..."
          m = disp.match(/filename\s*=\s*"([^"]+)"/i) || disp.match(/filename\s*=\s*([^;]+)/i);
          if (m && m[1]) {
            return trimFileName(decodeURIComponent(m[1].trim()));
          }
        }
      } catch {}
      return null;
    };

    const hinted = tryQueryFilename(url);
    if (hinted) return hinted;

    // Robustly handle local audio URLs for both absolute and relative:
    // /local-audio?name=filename.mp3
    if (url.includes("/local-audio?")) {
      const query = url.includes("?") ? url.split("?")[1] : "";
      const params = new URLSearchParams(query);
      const nameParam = params.get("name");
      if (nameParam) {
        const decodedName = decodeURIComponent(nameParam);
        return trimFileName(decodedName);
      }
    }

    // Handle R2 or generic paths: /path/to/filename___timestamp.extension
    const parts = url.split("/");
    if (parts.length > 1) {
      const encodedFileName = parts[parts.length - 1];
      const fullFileName = decodeURIComponent(encodedFileName);

      // Extract the original filename by splitting on the delimiter
      // Format: originalName___timestamp.extension
      const delimiterIndex = fullFileName.indexOf(R2_AUDIO_FILE_NAME_DELIMITER);
      if (delimiterIndex !== -1) {
        return fullFileName.substring(0, delimiterIndex);
      }

      // If the last segment looks like a hash/UUID, avoid showing it raw
      // e.g., "ab12cd34ef56...", "c1b2-3d4e-..."
      const looksHashy = /^(?:[A-Fa-f0-9_-]{16,}|[0-9a-fA-F-]{16,})$/.test(fullFileName.replace(/\.[^/.]+$/, ""));
      if (!looksHashy) {
        // Fallback to trimming extension if no delimiter found
        return trimFileName(fullFileName);
      }
      // As a last resort for hashy segments, try host + one segment up
      try {
        const parsed = new URL(url);
        const parent = parts.length >= 2 ? decodeURIComponent(parts[parts.length - 2]) : "";
        if (parent && !/^(?:v|track|audio|stream|file|download)$/i.test(parent)) {
          return trimFileName(parent);
        }
        // Else show host to avoid ugly hashes
        return parsed.hostname;
      } catch {
        // If URL parsing fails, return the raw but trimmed filename
        return trimFileName(fullFileName);
      }
    }

    throw new Error("Invalid URL: " + url);
  } catch {
    // Fallbacks also handle relative local-audio if previous step failed
    try {
      if (url.includes("?")) {
        const query = url.split("?")[1];
        const params = new URLSearchParams(query);
        const nameParam = params.get("name");
        if (nameParam) {
          const decodedName = decodeURIComponent(nameParam);
          return trimFileName(decodedName);
        }
      }
    } catch {}

    const lastSlashIndex = url.lastIndexOf("/");
    if (lastSlashIndex !== -1 && lastSlashIndex < url.length - 1) {
      const filename = url.substring(lastSlashIndex + 1);
      return trimFileName(decodeURIComponent(filename));
    }

    // Final fallback: return the URL as-is
    return url;
  }
};
