"use client";
import { useGlobalStore } from "@/store/global";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Library, ListMusic, MessageSquare } from "lucide-react";
import { Left } from "./Left";
import { Main } from "./Main";
import { Right } from "./Right";
import { TopBar } from "../room/TopBar";
import { SyncProgress } from "../ui/SyncProgress";
import { SyncCelebration } from "../ui/SyncCelebration";
import { Bottom } from "./Bottom";
import { Chat } from "../room/Chat";

interface DashboardProps {
  roomId: string;
}

export const Dashboard = ({ roomId }: DashboardProps) => {
  const isSynced = useGlobalStore((state) => state.isSynced);
  const isLoadingAudio = useGlobalStore((state) => state.isInitingSystem);
  const hasUserStartedSystem = useGlobalStore((state) => state.hasUserStartedSystem);
  const [showCelebration, setShowCelebration] = useState(false);
  const [wasSynced, setWasSynced] = useState(false);

  // Chat unread badge (mobile)
  const chatMessages = useGlobalStore((state) => state.chatMessages);
  const [activeTab, setActiveTab] = useState("queue");
  const [chatUnread, setChatUnread] = useState(0);

  // Check if sync was just completed
  useEffect(() => {
    if (isSynced && !wasSynced && hasUserStartedSystem) {
      setShowCelebration(true);
    }
    setWasSynced(isSynced);
  }, [isSynced, wasSynced, hasUserStartedSystem]);

  const isReady = !isLoadingAudio && isSynced;

  // Increment unread when a new message arrives and chat tab isn't active
  useEffect(() => {
    if (!isReady) return;
    if (activeTab !== "chat") setChatUnread((c) => c + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatMessages.length]);

  // Clear unread when switching to chat tab
  useEffect(() => {
    if (activeTab === "chat") setChatUnread(0);
  }, [activeTab]);

  const containerVariants = {
    hidden: {
      opacity: 0,
    },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <div className="w-full h-dvh flex flex-col text-foreground bg-background/60 backdrop-blur-2xl">
      {/* Top bar: Fixed height */}
      <TopBar roomId={roomId} />

      {/* Show SyncProgress during reconnection (when user has already started but lost sync) */}
      {!isSynced && hasUserStartedSystem && !isLoadingAudio && <SyncProgress />}

      {/* Sync Celebration */}
      <SyncCelebration 
        isVisible={showCelebration} 
        onComplete={() => setShowCelebration(false)}
      />

      {isReady && (
        <motion.div
          className="flex flex-1 flex-col overflow-hidden min-h-0"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* --- DESKTOP LAYOUT (lg+) --- */}
          <div className="hidden lg:flex lg:flex-1 lg:overflow-hidden min-h-0">
            <Left className="flex" />
            <Main />
            <Right className="flex lg:flex-shrink-0" />
          </div>

          {/* Desktop Bottom Player */}
          <div className="hidden lg:block">
            <Bottom />
          </div>

          {/* --- MOBILE LAYOUT (< lg) --- */}
          <div className="flex flex-1 flex-col lg:hidden min-h-0">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="flex-1 flex flex-col overflow-hidden min-h-0"
            >
              {/* Tab List at the top for mobile */}
              <TabsList className="shrink-0 grid w-full grid-cols-3 h-12 rounded-none p-0 bg-[#121212] border-b border-[#282828]">
                <TabsTrigger
                  value="library"
                  className="flex-1 data-[state=active]:bg-[#282828] rounded-none text-xs h-full gap-1 text-white/70 data-[state=active]:text-white transition-colors duration-200"
                >
                  <Library size={16} /> Session
                </TabsTrigger>
                <TabsTrigger
                  value="queue"
                  className="flex-1 data-[state=active]:bg-[#282828] rounded-none text-xs h-full gap-1 text-white/70 data-[state=active]:text-white transition-colors duration-200"
                >
                  <ListMusic size={16} /> Music
                </TabsTrigger>
                <TabsTrigger
                  value="chat"
                  className="flex-1 data-[state=active]:bg-[#282828] rounded-none text-xs h-full gap-1 text-white/70 data-[state=active]:text-white transition-colors duration-200"
                >
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare size={16} /> Chat
                    {chatUnread > 0 && (
                      <span className="ml-1 inline-flex items-center justify-center min-w-[1.1rem] h-4 px-1.5 rounded-full bg-red-500 text-white text-[10px] leading-none">
                        {chatUnread}
                      </span>
                    )}
                  </span>
                </TabsTrigger>
              </TabsList>

              {/* Tab Content Area - Scrolls independently */}
              <AnimatePresence mode="sync">
                <TabsContent
                  key="library"
                  value="library"
                  className="flex-1 overflow-y-auto mt-0 min-h-0"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="h-full"
                  >
                    <Left className="flex h-full w-full" />
                  </motion.div>
                </TabsContent>
                <TabsContent
                  key="queue"
                  value="queue"
                  className="flex-1 overflow-y-auto mt-0 min-h-0"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="h-full"
                  >
                    <Main />
                  </motion.div>
                </TabsContent>
                <TabsContent
                  key="chat"
                  value="chat"
                  className="flex-1 overflow-y-auto mt-0 min-h-0"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="h-full p-3"
                  >
                    <Chat />
                  </motion.div>
                </TabsContent>
              </AnimatePresence>
            </Tabs>

            {/* Bottom Player: Fixed height, outside the scrollable/tab area */}
            <Bottom />
          </div>
        </motion.div>
      )}
    </div>
  );
};
