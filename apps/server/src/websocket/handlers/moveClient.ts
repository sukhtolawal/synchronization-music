import { ExtractWSRequestFrom } from "@beatsync/shared";
import { requireCanMutate } from "../middlewares";
import { HandlerFunction } from "../types";

export const handleMoveClient: HandlerFunction<
  ExtractWSRequestFrom["REORDER_CLIENT"]
> = async ({ ws, message, server }) => {
  // Legacy alias: treat MOVE_CLIENT as reordering for spatial layout
  const { room } = requireCanMutate(ws);
  room.reorderClients(message.clientId, server);
};
