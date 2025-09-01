import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { Queue } from "../Queue";
import { LocalSearch } from "./LocalSearch";
import { SaavnSearch } from "./SaavnSearch";

export const Main = () => {
  return (
    <motion.div
      className={cn(
        "w-full lg:flex-1 overflow-y-auto h-full bg-[#121212]",
        "scrollbar-thin scrollbar-thumb-rounded-md scrollbar-thumb-white/10 scrollbar-track-transparent hover:scrollbar-thumb-white/20"
      )}
    >
      <motion.div className="p-6 pt-4">
        {/* Saavn online search */}
        <div className="mb-6">
          <SaavnSearch />
        </div>

        {/* Server-wide songs search */}
        <div className="mb-6">
          <LocalSearch />
        </div>

        <div className="rounded-xl border border-[#282828] bg-[#181818] shadow-none">
          <Queue className="mb-8" />
        </div>
      </motion.div>
    </motion.div>
  );
};
