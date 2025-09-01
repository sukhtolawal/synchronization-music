import { cn } from "@/lib/utils";
import { motion } from "motion/react";
// Chat-only panel (spatial controls removed)
import { Chat } from "../room/Chat";

interface RightProps {
  className?: string;
}

export const Right = ({ className }: RightProps) => {
  return (
    <motion.div
      className={cn(
        "w-full lg:w-80 lg:flex-shrink-0 border-l border-white/10 bg-white/5 backdrop-blur-xl flex flex-col pb-4 lg:pb-0 text-sm space-y-1 overflow-y-auto flex-shrink-0",
        "scrollbar-thin scrollbar-thumb-rounded-md scrollbar-thumb-white/10 scrollbar-track-transparent hover:scrollbar-thumb-white/20",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_8px_32px_rgba(0,0,0,0.35)]",
        className
      )}
    >
      {/* Right column: Chat only */}
      <motion.div className="flex-1 flex flex-col gap-3 p-3">
        <Chat />
      </motion.div>

    </motion.div>
  );
};
