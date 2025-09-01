import { ExtractWSRequestFrom } from "@beatsync/shared";
import { globalManager } from "../../managers";
import { MUSIC_PROVIDER_MANAGER } from "../../managers/MusicProviderManager";
import { sendBroadcast } from "../../utils/responses";
import { HandlerFunction } from "../types";

export const handleStreamMusic: HandlerFunction<
  ExtractWSRequestFrom["STREAM_MUSIC"]
> = async ({ ws, message, server }) => {
  const roomId = ws.data.roomId;
  console.log(`[handleStreamMusic] Received STREAM_MUSIC request for room ${roomId}`);
  console.log(`[handleStreamMusic] Message:`, message);

  // Require room to exist before processing stream request
  const room = globalManager.getRoom(roomId);
  if (!room) {
    console.error(`[handleStreamMusic] Room ${roomId} not found`);
    return;
  }

  // Generate unique job ID for tracking
  const idForJob =
    "url" in message && message.url
      ? message.url
      : typeof (message as any).trackId === "number"
      ? (message as any).trackId.toString()
      : "unknown";
  const jobId = `${idForJob}-${Date.now()}`;

  // Add job to room and broadcast updated count
  room.addStreamJob(jobId, idForJob);
  const jobCount = room.getActiveStreamJobCount();
  console.log(`[handleStreamMusic] Active jobs: ${jobCount}`);
  sendBroadcast({
    server,
    roomId,
    message: {
      type: "STREAM_JOB_UPDATE",
      activeJobCount: jobCount,
    },
  });

  try {
    // Resolve stream URL: either provided directly, or via provider by trackId
    let streamUrl: string;
    if ("url" in message && message.url) {
      streamUrl = message.url;
    } else if (typeof (message as any).trackId === "number") {
      const trackId = (message as any).trackId as number;
      const streamResponse = await MUSIC_PROVIDER_MANAGER.stream(trackId);
      if (!streamResponse.success) {
        throw new Error("Failed to get stream URL");
      }
      streamUrl = streamResponse.data.url;
    } else {
      throw new Error("STREAM_MUSIC requires either url or trackId");
    }
    // Build proxied URL (no persistence)
    const base = process.env.PUBLIC_API_URL || "http://localhost:8080";
    const publicUrl = `${base}/proxy-audio?src=${encodeURIComponent(streamUrl)}`;

    // Add the audio source to the room (use publicUrl) and get updated list
    console.log(`[handleStreamMusic] Adding audio source to room`);
    const title = (message as any).trackName as string | undefined;
    const sources = room.addAudioSource({ url: publicUrl, title });
    console.log(`[handleStreamMusic] Broadcasting SET_AUDIO_SOURCES with ${sources.length} sources`);
    console.log(`[handleStreamMusic] Sources:`, sources.map(s => ({ url: s.url, title: s.title })));
    
    sendBroadcast({
      server,
      roomId,
      message: {
        type: "ROOM_EVENT",
        event: {
          type: "SET_AUDIO_SOURCES",
          sources,
          // Auto-select the newly added source so clients can prioritize loading/playing it
          currentAudioSource: publicUrl,
        },
      },
    });

    console.log(`[handleStreamMusic] Successfully queued proxied stream`);
  } catch (error) {
    console.error("[handleStreamMusic] Error:", error);
  } finally {
    // Job completed or failed - remove from tracking and notify clients
    room.removeStreamJob(jobId);
    sendBroadcast({
      server,
      roomId,
      message: {
        type: "STREAM_JOB_UPDATE",
        activeJobCount: room.getActiveStreamJobCount(),
      },
    });
  }
};
