"use client";

import { cn } from "@/lib/utils";
import { useRoomStore } from "@/store/room";
import { Hash } from "lucide-react";
import { motion } from "motion/react";
import { AudioUploaderMinimal } from "../AudioUploaderMinimal";
import { Separator } from "../ui/separator";
import { ConnectedUsersList } from "./ConnectedUsersList";
import { GlobalVolumeControl } from "./GlobalVolumeControl";
import { PlaybackPermissions } from "./PlaybackPermissions";

interface LeftProps {
  className?: string;
}

export const Left = ({ className }: LeftProps) => {
  // const shareRoom = () => {
  //   try {
  //     navigator.share({
  //       title: "Join my sukh ❤️ simer room",
  //       text: `Join my sukh ❤️ simer room with code: ${roomId}`,
  //       url: window.location.href,
  //     });
  //   } catch {
  //     copyRoomId();
  //   }
  // };

  const roomId = useRoomStore((state) => state.roomId);

  return (
    <motion.div
      className={cn(
        // Spotify-like left sidebar
        "w-full lg:w-80 lg:flex-shrink-0 border-l border-[#282828] bg-[#000000] flex flex-col pb-4 lg:pb-0 text-sm space-y-1 overflow-y-auto flex-shrink-0",
        "scrollbar-thin scrollbar-thumb-rounded-md scrollbar-thumb-white/10 scrollbar-track-transparent hover:scrollbar-thumb-white/20",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.03),0_8px_32px_rgba(0,0,0,0.35)]",
        className
      )}
    >
      {/* Header section intentionally simplified */}

      {/* Header */}
      <motion.div className="px-3.5 space-y-2.5 py-2 mt-1">
        <div className="flex items-center gap-2 font-medium text-white">
          <Hash size={18} />
          <span>Room {roomId}</span>
        </div>
      </motion.div>

      {/* Spotify-like primary navigation */}
      <motion.div
        className="px-3.5"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <div
          className={cn(
            "relative rounded-2xl p-4 md:p-5",
            "bg-gradient-to-br from-rose-500/10 via-fuchsia-500/10 to-indigo-500/10",
            "border border-white/10",
            "shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_8px_32px_rgba(0,0,0,0.35)]"
          )}
        >
          <div className="absolute inset-0 pointer-events-none [mask-image:radial-gradient(60%_60%_at_50%_0%,white,transparent)]" />
          <p className="relative z-10 text-base md:text-lg leading-relaxed font-serif italic text-white/90">
            <span className="bg-gradient-to-r from-rose-300 via-fuchsia-300 to-indigo-300 bg-clip-text text-transparent font-semibold">
              “Every time we listen together, I fall a little harder — not just for the song, but for the girl who makes it unforgettable.”
            </span>
            <span className="ml-1">🎧💓</span>
          </p>
          <div className="relative z-10 mt-3 flex items-center justify-end gap-2">
            <span className="text-xs text-white/50">from</span>
            <span className="text-sm tracking-wide font-semibold bg-gradient-to-r from-rose-400 to-fuchsia-400 bg-clip-text text-transparent">
              Sukh
            </span>
          </div>
        </div>
      </motion.div>

      <Separator className="bg-[#282828]" />

      <PlaybackPermissions />

      <Separator className="bg-neutral-800/50" />

      <div className="block lg:hidden">
        <GlobalVolumeControl isMobile />
        <Separator className="bg-neutral-800/50" />
      </div>

      {/* Connected Users List */}
      <ConnectedUsersList />

      {/* Playback Permissions */}

      {/* <Separator className="bg-neutral-800/50" /> */}

      {/* Tools */}
      <motion.div className="mt-auto pb-4 pt-2 text-neutral-300">
        <div className="pl-3 pr-3">
          <AudioUploaderMinimal />
        </div>
      </motion.div>
    </motion.div>
  );
};
