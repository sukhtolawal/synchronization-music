import { z } from "zod";
import {
  LocationSchema,
  PauseActionSchema,
  PlayActionSchema,
  SetPlaybackControlsSchema,
} from "./WSRequest";
import { AudioSourceSchema, PositionSchema } from "./basic";

// Client change
const ClientSchema = z.object({
  username: z.string(),
  clientId: z.string(),
  ws: z.any(),
  rtt: z.number().nonnegative().default(0), // Round-trip time in milliseconds
  position: PositionSchema,
  lastNtpResponse: z.number().default(0), // Last NTP response timestamp
  isAdmin: z.boolean().default(false), // Admin status
  location: LocationSchema.optional(),
});
export type ClientType = z.infer<typeof ClientSchema>;
const ClientChangeMessageSchema = z.object({
  type: z.literal("CLIENT_CHANGE"),
  clients: z.array(ClientSchema),
});

// Set audio sources
const SetAudioSourcesSchema = z.object({
  type: z.literal("SET_AUDIO_SOURCES"),
  sources: z.array(AudioSourceSchema),
  currentAudioSource: z.string().optional(),
});
export type SetAudioSourcesType = z.infer<typeof SetAudioSourcesSchema>;

const RoomEventSchema = z.object({
  type: z.literal("ROOM_EVENT"),
  event: z.discriminatedUnion("type", [
    ClientChangeMessageSchema,
    SetAudioSourcesSchema,
    SetPlaybackControlsSchema,
  ]),
});

// SCHEDULED ACTIONS
// Spatial broadcast removed

const GlobalVolumeConfigSchema = z.object({
  type: z.literal("GLOBAL_VOLUME_CONFIG"),
  volume: z.number().min(0).max(1),
  rampTime: z.number(), // smooth transition
});
export type GlobalVolumeConfigType = z.infer<typeof GlobalVolumeConfigSchema>;

// Spatial audio scheduled action payloads
const SpatialGainSchema = z.object({
  gain: z.number().min(0).max(1),
  rampTime: z.number(),
});

export const SpatialConfigSchema = z.object({
  type: z.literal("SPATIAL_CONFIG"),
  listeningSource: PositionSchema,
  gains: z.record(z.string(), SpatialGainSchema),
});
export type SpatialConfigType = z.infer<typeof SpatialConfigSchema>;

const StreamJobUpdateSchema = z.object({
  type: z.literal("STREAM_JOB_UPDATE"),
  activeJobCount: z.number().nonnegative(),
});
export type StreamJobUpdateType = z.infer<typeof StreamJobUpdateSchema>;

export const ScheduledActionSchema = z.object({
  type: z.literal("SCHEDULED_ACTION"),
  serverTimeToExecute: z.number(),
  scheduledAction: z.discriminatedUnion("type", [
    PlayActionSchema,
    PauseActionSchema,
    GlobalVolumeConfigSchema,
    SpatialConfigSchema,
    z.object({ type: z.literal("STOP_SPATIAL_AUDIO") }),
  ]),
});

// Export both broadcast types
export const WSBroadcastSchema = z.discriminatedUnion("type", [
  ScheduledActionSchema,
  RoomEventSchema,
  StreamJobUpdateSchema,
  z.object({
    type: z.literal("CHAT_EVENT"),
    clientId: z.string(),
    username: z.string(),
    text: z.string(),
    timestamp: z.number(),
  }),
]);
export type WSBroadcastType = z.infer<typeof WSBroadcastSchema>;
