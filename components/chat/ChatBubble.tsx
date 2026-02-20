"use client";

import type { ChatMessage } from "@/types";

interface ChatBubbleProps {
  message: ChatMessage;
  isMe: boolean;
}

export default function ChatBubble({ message, isMe }: ChatBubbleProps) {
  return (
    <div className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
          isMe
            ? "bg-gradient-to-br from-violet-500/30 to-fuchsia-500/30 text-violet-100"
            : "bg-white/10 text-gray-300"
        }`}
      >
        {!isMe && (
          <p className="mb-1 text-[10px] font-medium text-violet-400">Support</p>
        )}
        <p className="whitespace-pre-wrap break-words">{message.text}</p>
        <p
          className={`mt-1 text-[10px] ${
            isMe ? "text-right text-violet-400/50" : "text-gray-600"
          }`}
        >
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
    </div>
  );
}
