import { ExtractWSRequestFrom } from "@beatsync/shared";
import { requireCanMutate } from "../middlewares";
import { HandlerFunction } from "../types";

export const handleSetListeningSource: HandlerFunction<
  ExtractWSRequestFrom["SET_LISTENING_SOURCE"]
> = async ({ ws, message, server }) => {
  // Handle listening source update
  const { room } = requireCanMutate(ws);

  const { x, y } = message;
  room.updateListeningSource({ x, y }, server);
};
