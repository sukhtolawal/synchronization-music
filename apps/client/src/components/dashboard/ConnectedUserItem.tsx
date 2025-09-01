"use client";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/useIsMobile";
import { ClientType } from "@beatsync/shared";
import { TooltipPortal } from "@radix-ui/react-tooltip";
import { Crown, MoreVertical, User, MapPin, Wifi } from "lucide-react";
import { motion } from "motion/react";
import { memo, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../ui/popover";

export interface ConnectedUserItemProps {
  client: ClientType;
  isCurrentUser: boolean;
  isAdmin: boolean;
  onSetAdmin: (clientId: string, isAdmin: boolean) => void;
}

export const ConnectedUserItem = memo<ConnectedUserItemProps>(
  ({ client, isCurrentUser, isAdmin, onSetAdmin }) => {
    const isMobile = useIsMobile();
    const [showLocation, setShowLocation] = useState(false);

    // Location content shared between Tooltip and Popover
    const LocationContent = () => (
      <div className="space-y-2 p-1">
        <div className="flex items-center gap-2">
          <div className="w-4 flex justify-center">
            {client.isAdmin ? (
              <Crown
                className="h-3 w-3 text-yellow-500"
                fill="currentColor"
              />
            ) : (
              <User className="h-3 w-3 text-muted-foreground" />
            )}
          </div>
          <p className="font-medium text-sm text-foreground">
            {client.username}
          </p>
        </div>
        {client.location ? (
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPin className="h-3 w-3 text-blue-400" />
              <span className="text-foreground/80 font-medium">
                {client.location.city}, {client.location.region}
              </span>
            </div>
            <div className="flex items-center gap-2 ml-5">
              <span className="text-foreground/60">
                {client.location.country}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <MapPin className="h-3 w-3 text-muted-foreground/40" />
            <p className="text-xs text-muted-foreground/60 italic">
              Location unavailable
            </p>
          </div>
        )}
      </div>
    );

    const avatarContent = (
      <div className="relative group">
        <Avatar className="h-10 w-10 ring-2 ring-offset-2 ring-offset-background transition-all duration-300 group-hover:ring-primary/30">
          <AvatarImage
            src={`https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${encodeURIComponent(client.clientId)}`}
            className="object-cover w-full h-full"
            alt={client.username}
          />
          <AvatarFallback
            className={cn(
              "text-sm font-semibold transition-all duration-300",
              isCurrentUser 
                ? "bg-gradient-to-br from-primary-500 to-primary-600 text-primary-50" 
                : "bg-gradient-to-br from-neutral-600 to-neutral-700 text-neutral-100"
            )}
          >
            {client.username
              .split("-")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </AvatarFallback>
        </Avatar>
        {/* Admin crown indicator */}
        {client.isAdmin && (
          <motion.div 
            className="absolute -top-1 -right-1 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full p-1 shadow-lg"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <Crown
              className="h-3 w-3 text-yellow-900"
              fill="currentColor"
            />
          </motion.div>
        )}
        {/* Online status indicator */}
        <div className="absolute -bottom-0.5 -right-0.5 bg-green-500 rounded-full p-0.5 ring-2 ring-background">
          <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse" />
        </div>
      </div>
    );

    return (
      <motion.div
        className={cn(
          "group relative flex items-center gap-3 p-3 rounded-xl transition-all duration-300 text-sm border border-transparent",
          "hover:bg-white/5 hover:border-white/10 hover:shadow-lg hover:shadow-black/10",
          isCurrentUser 
            ? "bg-gradient-to-r from-primary-500/10 to-primary-600/5 border-primary-500/20" 
            : "bg-neutral-900/30"
        )}
        initial={{ opacity: 0, y: 10 }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {/* Background glow effect for current user */}
        {isCurrentUser && (
          <div className="absolute inset-0 bg-gradient-to-r from-primary-500/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        )}

        {/* Conditionally render Tooltip (desktop) or Popover (mobile) */}
        {isMobile ? (
          <Popover open={showLocation} onOpenChange={setShowLocation}>
            <PopoverTrigger asChild>
              <button
                className="focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-background rounded-full transition-all duration-200"
                onClick={() => setShowLocation(!showLocation)}
              >
                {avatarContent}
              </button>
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="center"
              className="bg-background/95 backdrop-blur-sm border-border/50 px-4 py-3 font-mono w-auto shadow-xl"
            >
              <LocationContent />
            </PopoverContent>
          </Popover>
        ) : (
          <Tooltip delayDuration={100}>
            <TooltipTrigger asChild>
              <button className="focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-background rounded-full transition-all duration-200">
                {avatarContent}
              </button>
            </TooltipTrigger>
            <TooltipPortal>
              <TooltipContent
                side="top"
                align="center"
                collisionPadding={8}
                className="bg-background/95 backdrop-blur-sm border-border/50 px-4 py-3 font-mono shadow-xl"
              >
                <LocationContent />
              </TooltipContent>
            </TooltipPortal>
          </Tooltip>
        )}

        {/* User info section */}
        <div className="flex flex-col min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <div className="text-sm font-semibold truncate text-foreground">
              {client.username}
            </div>
            {client.location && (
              <MapPin className="h-3 w-3 text-blue-400/60 flex-shrink-0" />
            )}
          </div>
          {client.location && (
            <div className="text-xs text-muted-foreground truncate">
              {client.location.city}, {client.location.country}
            </div>
          )}
        </div>

        {/* Status badge */}
        <div className="flex items-center gap-2">
          <Badge
            variant={isCurrentUser ? "default" : "outline"}
            className={cn(
              "text-xs shrink-0 px-2 py-1 h-6 font-medium transition-all duration-300",
              isCurrentUser 
                ? "bg-gradient-to-r from-primary-500 to-primary-600 text-primary-50 shadow-lg shadow-primary-500/25" 
                : "bg-neutral-800/50 text-neutral-300 border-neutral-700 hover:bg-neutral-700/50"
            )}
          >
            <Wifi className="h-2.5 w-2.5 mr-1" />
            {isCurrentUser ? "You" : "Online"}
          </Badge>

          {/* Admin controls dropdown - only show if current user is admin and not targeting self */}
          {isAdmin && !isCurrentUser && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 hover:bg-neutral-700/50 opacity-0 group-hover:opacity-100 transition-all duration-300"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44 bg-background/95 backdrop-blur-sm border-border/50">
                {client.isAdmin ? (
                  <DropdownMenuItem
                    onClick={() => onSetAdmin(client.clientId, false)}
                    className="text-xs hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Crown className="h-3 w-3 mr-2 text-red-500" />
                    Remove Admin
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    onClick={() => onSetAdmin(client.clientId, true)}
                    className="text-xs hover:bg-green-500/10 hover:text-green-400"
                  >
                    <Crown className="h-3 w-3 mr-2 text-green-500" />
                    Make Admin
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </motion.div>
    );
  }
);

ConnectedUserItem.displayName = "ConnectedUserItem";
