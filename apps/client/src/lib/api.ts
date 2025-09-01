import { GetActiveRoomsType } from "@beatsync/shared";

// Resolve API base URL robustly for cross-device access (e.g., Tailscale)
// Prefer NEXT_PUBLIC_API_URL, but if it's missing or points to localhost,
// fall back to the current browser hostname with port 8080.
function resolveApiBase(): string {
  const envBase = process.env.NEXT_PUBLIC_API_URL?.trim();
  const isLocalhost = (u: string) => /(^|\/)localhost(?::\d+)?/i.test(u) || /127\.0\.0\.1/.test(u);

  if (envBase && !isLocalhost(envBase)) return envBase;

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    const protocol = window.location.protocol === "https:" ? "https" : "http";
    // Server is expected on 8080
    return `${protocol}://${host}:8080`;
  }

  // SSR fallback: keep envBase or default localhost (best effort)
  return envBase || "http://localhost:8080";
}

const BASE_URL = resolveApiBase();

export const fetchAudio = async (url: string) => {
  try {
    // Direct fetch from R2 public URL - zero server bandwidth
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Failed to fetch audio: ${response.statusText}`);
    }

    return await response.blob();
  } catch (error) {
    throw new Error(`Failed to fetch audio: ${error}`);
  }
};

export async function fetchActiveRooms() {
  const response = await fetch(`${BASE_URL}/active-rooms`);
  const data: GetActiveRoomsType = await response.json();
  return data;
}
