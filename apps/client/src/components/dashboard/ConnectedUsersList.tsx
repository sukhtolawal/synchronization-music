"use client";
import { useClientId } from "@/hooks/useClientId";
import { useGlobalStore } from "@/store/global";
import { TooltipPortal } from "@radix-ui/react-tooltip";
import { Users, Globe, Signal } from "lucide-react";
import { useMemo } from "react";
import { Badge } from "../ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { ConnectedUserItem } from "./ConnectedUserItem";
import { motion } from "motion/react";

export const ConnectedUsersList = () => {
  const { clientId } = useClientId();
  const clients = useGlobalStore((state) => state.connectedClients);
  // const reorderClient = useGlobalStore((state) => state.reorderClient);
  const setAdminStatus = useGlobalStore((state) => state.setAdminStatus);

  // Get current user from global store
  const currentUser = useGlobalStore((state) => state.currentUser);
  const isCurrentUserAdmin = currentUser?.isAdmin || false;

  // Memoize client data to avoid unnecessary recalculations
  const clientsWithData = useMemo(() => {
    return clients.map((client) => {
      const isCurrentUser = client.clientId === clientId;
      return { client, isCurrentUser };
    });
  }, [clients, clientId]);

  return (
    <TooltipProvider>
      <motion.div 
        className="relative"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        {/* Header section */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20">
                <Users className="h-4 w-4 text-blue-400" />
              </div>
              <div className="absolute -top-1 -right-1 bg-green-500 rounded-full p-0.5">
                <div className="h-1.5 w-1.5 bg-green-400 rounded-full animate-pulse" />
              </div>
            </div>
            <div className="flex flex-col">
              <h2 className="text-sm font-semibold text-foreground tracking-wide">
                Connected Users
              </h2>
              <p className="text-xs text-muted-foreground">
                {clients.length} {clients.length === 1 ? "person" : "people"} online
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Tooltip delayDuration={300}>
              <TooltipTrigger asChild>
                <div className="p-2 rounded-lg bg-neutral-800/50 hover:bg-neutral-700/50 transition-colors duration-200 cursor-help">
                  <Globe className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground transition-colors" />
                </div>
              </TooltipTrigger>
              <TooltipPortal>
                <TooltipContent side="top" className="max-w-xs bg-background/95 backdrop-blur-sm border-border/50">
                  <div className="text-xs font-mono p-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <Signal className="h-3 w-3 text-blue-400" />
                      <span className="font-medium">Location Data</span>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      Locations are estimated from IP addresses using public geolocation databases. 
                      Accuracy varies by region and network configuration.
                    </p>
                  </div>
                </TooltipContent>
              </TooltipPortal>
            </Tooltip>
            
            <Badge 
              variant="outline" 
              className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/20 text-blue-400 font-medium px-3 py-1"
            >
              {clients.length}
            </Badge>
          </div>
        </div>

        {/* Users list container */}
        <div className="px-4 pb-4">
          {clients.length === 0 ? (
            <motion.div 
              className="text-center py-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="p-4 rounded-2xl bg-neutral-900/30 border border-neutral-800/50">
                <div className="flex flex-col items-center gap-3">
                  <div className="p-3 rounded-full bg-neutral-800/50">
                    <Users className="h-6 w-6 text-neutral-500" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-neutral-400">
                      No other users connected
                    </p>
                    <p className="text-xs text-neutral-500">
                      Share your room link to invite friends
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              className="space-y-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              {/* List of connected users - Constrained height */}
              <div className="relative">
                <div className="space-y-2 overflow-y-auto flex-shrink-0 scrollbar-thin scrollbar-thumb-rounded-md scrollbar-thumb-muted-foreground/10 scrollbar-track-transparent hover:scrollbar-thumb-muted-foreground/20 -mx-1 px-1 max-h-80">
                  {clientsWithData.map(({ client, isCurrentUser }, index) => (
                    <motion.div
                      key={client.clientId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ 
                        duration: 0.4, 
                        ease: "easeOut",
                        delay: index * 0.1 
                      }}
                    >
                      <ConnectedUserItem
                        client={client}
                        isCurrentUser={isCurrentUser}
                        isAdmin={isCurrentUserAdmin}
                        onSetAdmin={setAdminStatus}
                      />
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </TooltipProvider>
  );
};
