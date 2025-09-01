import { errorResponse, jsonResponse } from "../utils/responses";
import { readdirSync, statSync } from "node:fs";
import path from "node:path";

// WARNING: Serving arbitrary local files is potentially unsafe.
// This endpoint whitelists a single directory via LOCAL_SONGS_DIR and only
// serves files with common audio extensions.

const AUDIO_EXTENSIONS = new Set([
  ".mp3",
  ".wav",
  ".m4a",
  ".aac",
  ".ogg",
  ".flac",
  ".webm",
]);

function getLocalSongsDir(): string | null {
  const dir = process.env.LOCAL_SONGS_DIR;
  return dir && dir.trim().length > 0 ? dir : null;
}

export async function handleListLocalSongs(req: Request) {
  try {
    if (req.method !== "GET") {
      return errorResponse("Method not allowed", 405);
    }

    const baseDir = getLocalSongsDir();
    if (!baseDir) {
      return jsonResponse([]); // No directory configured; return empty list
    }

    let entries: string[] = [];
    try {
      entries = readdirSync(baseDir);
    } catch (e) {
      // Directory not found or not readable → return empty list
      return jsonResponse([]);
    }

    const files = entries
      .filter((name) => {
        const full = path.join(baseDir, name);
        try {
          return statSync(full).isFile();
        } catch {
          return false;
        }
      })
      .filter((name) => AUDIO_EXTENSIONS.has(path.extname(name).toLowerCase()))
      .map((name) => ({ name, url: `/local-audio?name=${encodeURIComponent(name)}` }));

    return jsonResponse(files);
  } catch (error) {
    console.error("Failed to list local songs:", error);
    return errorResponse("Failed to list local songs", 500);
  }
}

export async function handleGetLocalAudio(req: Request) {
  try {
    if (req.method !== "GET") {
      return errorResponse("Method not allowed", 405);
    }

    const baseDir = getLocalSongsDir();
    if (!baseDir) {
      return errorResponse("LOCAL_SONGS_DIR not set", 500);
    }

    const url = new URL(req.url);
    const name = url.searchParams.get("name");
    if (!name) {
      return errorResponse("Missing name", 400);
    }

    // Basic path traversal guard: disallow any path separators
    if (name.includes("/") || name.includes("..")) {
      return errorResponse("Invalid file name", 400);
    }

    const fullPath = path.join(baseDir, name);
    const file = Bun.file(fullPath);
    if (!(await file.exists())) {
      return errorResponse("File not found", 404);
    }

    return new Response(file, {
      headers: {
        "Content-Type": file.type || "application/octet-stream",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("Failed to serve local audio:", error);
    return errorResponse("Failed to serve local audio", 500);
  }
}


