"use client";
import { useGlobalStore } from "@/store/global";
import { useRoomStore } from "@/store/room";
import { useEffect } from "react";
// Announcement banner removed per requirements
import { Join } from "@/components/Join";

export default function Home() {
  const resetGlobalStore = useGlobalStore((state) => state.resetStore);
  const resetRoomStore = useRoomStore((state) => state.reset);

  useEffect(() => {
    console.log("resetting stores");
    // Reset both stores when the main page is loaded
    resetGlobalStore();
    resetRoomStore();
  }, [resetGlobalStore, resetRoomStore]);

  return <Join />;
}
