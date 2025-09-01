import { ExtractWSRequestFrom } from "@beatsync/shared";
import { sendBroadcast } from "../../utils/responses";
import { requireCanMutate } from "../middlewares";
import { HandlerFunction } from "../types";

export const handlePlay: HandlerFunction<
  ExtractWSRequestFrom["PLAY"]
> = async ({ ws, message, server }) => {
  const { room } = requireCanMutate(ws);

  // Use dynamic scheduling based on max client RTT
  const serverTimeToExecute = room.getScheduledExecutionTime();

  // Update playback state
  room.updatePlaybackSchedulePlay(message, serverTimeToExecute);

  // Ensure the played audio exists in the room's audio sources so others can load it
  const currentSources = room.getState().audioSources;
  const hasExact = currentSources.some((s) => s.url === message.audioSource);
  let hasRelativeMatch = false;
  try {
    const parsed = new URL(message.audioSource);
    const relative = parsed.pathname + parsed.search;
    hasRelativeMatch = currentSources.some((s) => s.url === relative);
  } catch {
    // Not a full URL, ignore
  }

  if (!hasExact && !hasRelativeMatch) {
    const updatedSources = room.addAudioSource({ url: message.audioSource });
    // Broadcast updated sources so clients can prioritize loading the current track
    sendBroadcast({
      server,
      roomId: ws.data.roomId,
      message: {
        type: "ROOM_EVENT",
        event: {
          type: "SET_AUDIO_SOURCES",
          sources: updatedSources,
          currentAudioSource: message.audioSource,
        },
      },
    });
  }

  sendBroadcast({
    server,
    roomId: ws.data.roomId,
    message: {
      type: "SCHEDULED_ACTION",
      scheduledAction: message,
      serverTimeToExecute: serverTimeToExecute,
      // Dynamic delay based on actual client RTTs
    },
  });
};
