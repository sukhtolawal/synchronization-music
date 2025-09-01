import { ExtractWSRequestFrom } from "@beatsync/shared";
import { sendBroadcast } from "../../utils/responses";
import { requireRoom } from "../middlewares";
import { HandlerFunction } from "../types";

export const handleChatMessage: HandlerFunction<
  ExtractWSRequestFrom["CHAT_MESSAGE"]
> = async ({ ws, message, server }) => {
  const { room } = requireRoom(ws);

  sendBroadcast({
    server,
    roomId: room.getRoomId(),
    message: {
      type: "CHAT_EVENT",
      clientId: ws.data.clientId,
      username: ws.data.username,
      text: message.text,
      timestamp: Date.now(),
    },
  });
};





