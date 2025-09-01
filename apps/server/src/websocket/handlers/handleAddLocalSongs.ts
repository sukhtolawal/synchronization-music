import { ExtractWSRequestFrom } from "@beatsync/shared";
import { sendBroadcast } from "../../utils/responses";
import { requireCanMutate } from "../middlewares";
import { HandlerFunction } from "../types";

function normalizeLocalUrl(input: string): string {
  // If absolute, strip origin and keep path + search
  try {
    if (input.startsWith("http")) {
      const u = new URL(input);
      return `${u.pathname}${u.search}`;
    }
  } catch {}
  return input;
}

function isValidLocalUrl(url: string): boolean {
  if (!url.startsWith("/local-audio")) return false;
  const qIndex = url.indexOf("?");
  const query = qIndex >= 0 ? url.slice(qIndex + 1) : "";
  const params = new URLSearchParams(query);
  const name = params.get("name");
  if (!name) return false;
  // Basic traversal guard
  if (name.includes("/") || name.includes("..")) return false;
  return true;
}

export const handleAddLocalSongs: HandlerFunction<
  ExtractWSRequestFrom["ADD_LOCAL_SONGS"]
> = async ({ ws, message, server }) => {
  const { room } = requireCanMutate(ws);

  // Normalize and validate incoming URLs
  const requested = Array.from(new Set(message.urls.map(normalizeLocalUrl))).filter(
    isValidLocalUrl
  );

  if (requested.length === 0) {
    return; // Nothing valid to add
  }

  // Build a set of existing URLs (normalize local absolute -> relative for comparison)
  const existingSet = new Set(
    room
      .getState()
      .audioSources.map((s) => normalizeLocalUrl(s.url))
  );

  // Only add new ones
  const toAdd = requested.filter((u) => !existingSet.has(u));
  if (toAdd.length === 0) {
    console.log(`[${ws.data.roomId}] No new local songs to add.`);
    return;
  }

  for (const url of toAdd) {
    room.addAudioSource({ url });
  }

  const updated = room.getState().audioSources;

  sendBroadcast({
    server,
    roomId: ws.data.roomId,
    message: {
      type: "ROOM_EVENT",
      event: {
        type: "SET_AUDIO_SOURCES",
        sources: updated,
        currentAudioSource: room.getPlaybackState().audioSource || undefined,
      },
    },
  });
};
