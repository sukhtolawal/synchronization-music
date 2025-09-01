"use client";

import { useGlobalStore } from "@/store/global";
import { Fragment, useEffect, useRef, useState } from "react";
import { useClientId } from "@/hooks/useClientId";
import { Send } from "lucide-react";

export const Chat = () => {
  const messages = useGlobalStore((s) => s.chatMessages);
  const sendChatMessage = useGlobalStore((s) => s.sendChatMessage);
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const { clientId } = useClientId();

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages.length]);

  const formatTime = (ts: number) =>
    new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const dateLabel = (ts: number) => {
    const d = new Date(ts);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const dStr = d.toDateString();
    if (dStr === today.toDateString()) return "Today";
    if (dStr === yesterday.toDateString()) return "Yesterday";

    return d.toLocaleDateString([], { day: "2-digit", month: "short", year: "numeric" });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    sendChatMessage(trimmed);
    setText("");
  };

  return (
    <div className="flex flex-col border border-white/10 bg-white/5 backdrop-blur-xl rounded-xl overflow-hidden h-full min-h-[16rem]">
      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-3 space-y-1.5 scrollbar-thin scrollbar-thumb-white/20"
      >
        {messages.map((m, idx) => {
          const prev = idx > 0 ? messages[idx - 1] : null;
          const next = idx < messages.length - 1 ? messages[idx + 1] : null;

          const isSelf = m.clientId === clientId;
          const isPrevSameSender = !!prev && prev.clientId === m.clientId;
          const isNextSameSender = !!next && next.clientId === m.clientId;
          const isGroupStart = !isPrevSameSender;

          const bubbleBase =
            "relative max-w-[80%] inline-flex flex-col px-3 py-2 text-sm border shadow-sm whitespace-pre-wrap break-words rounded-2xl";
          const selfColors =
            "bg-emerald-500/20 border-emerald-500/30 text-foreground/90";
          const otherColors =
            "bg-white/10 border-white/10 text-foreground/90";

          const corners = isSelf
            ? [
                isPrevSameSender ? "rounded-tr-2xl" : "rounded-tr-sm",
                isNextSameSender ? "rounded-br-2xl" : "rounded-br-sm",
              ].join(" ")
            : [
                isPrevSameSender ? "rounded-tl-2xl" : "rounded-tl-sm",
                isNextSameSender ? "rounded-bl-2xl" : "rounded-bl-sm",
              ].join(" ");

          const mt = isGroupStart ? "mt-3" : "mt-0.5";
          const timeColor = isSelf ? "text-emerald-200/70" : "text-foreground/50";
          const bubbleClass = [bubbleBase, isSelf ? selfColors : otherColors, corners, mt].join(" ");

          const showDateSeparator =
            !prev ||
            new Date(prev.timestamp).toDateString() !== new Date(m.timestamp).toDateString();

          return (
            <Fragment key={`${m.timestamp}-${m.clientId}-${idx}`}>
              {showDateSeparator && (
                <div className="flex justify-center my-2">
                  <span className="px-3 py-1 rounded-full text-[11px] bg-white/10 border border-white/10 text-foreground/70">
                    {dateLabel(m.timestamp)}
                  </span>
                </div>
              )}
              <div className={`flex ${isSelf ? "justify-end" : "justify-start"}`}>
                <div className={bubbleClass}>
                  {!isSelf && isGroupStart && (
                    <div className="text-[11px] font-medium text-foreground mb-0.5">
                      {m.username}
                    </div>
                  )}
                  <div>{m.text}</div>
                  <div className={`mt-1 self-end text-[10px] ${timeColor}`}>
                    {formatTime(m.timestamp)}
                  </div>

                  {isGroupStart && (
                    <span
                      className={[
                        "absolute bottom-1 h-2 w-2 rotate-45",
                        isSelf
                          ? "right-[-4px] bg-emerald-500/20 border-r border-b border-emerald-500/30"
                          : "left-[-4px] bg-white/10 border-r border-b border-white/10",
                      ].join(" ")}
                    />
                  )}
                </div>
              </div>
            </Fragment>
          );
        })}
        {messages.length === 0 && (
          <div className="text-xs text-foreground/50 text-center py-4">
            No messages yet. Say hello!
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={onSubmit}
        className="border-t border-white/10 p-2 flex items-center gap-2 bg-background/40"
      >
        <div className="flex-1 flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3">
          <input
            className="flex-1 h-10 bg-transparent outline-none text-foreground placeholder:text-foreground/50"
            placeholder="Type a message"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-50"
          disabled={!text.trim()}
          aria-label="Send"
          title="Send"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
