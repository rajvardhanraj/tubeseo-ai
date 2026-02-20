"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2, MessageSquare } from "lucide-react";
import AdminChatPanel from "@/components/admin/AdminChatPanel";
import type { ChatConversation } from "@/types";

export default function AdminChatPage() {
  const { data: session } = useSession();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [selected, setSelected] = useState<ChatConversation | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchConversations = async () => {
    try {
      const res = await fetch("/api/chat/conversations");
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(fetchConversations, 5000);
    return () => clearInterval(interval);
  }, []);

  const currentUserId = (session?.user as { id?: string })?.id || "";

  const getOtherParticipant = (conv: ChatConversation) =>
    conv.participants.find((p) => p._id !== currentUserId);

  return (
    <div className="h-[calc(100vh-4rem)]">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-white">Chat</h1>
        <p className="mt-1 text-sm text-gray-500">
          Two-way messages with users
        </p>
      </div>

      <div className="flex h-[calc(100%-5rem)] overflow-hidden rounded-2xl border border-white/10">
        {/* Conversation List */}
        <div className="w-72 flex-shrink-0 overflow-y-auto border-r border-white/10 bg-white/[0.01]">
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center gap-2 text-center">
              <MessageSquare className="h-8 w-8 text-gray-600" />
              <p className="text-sm text-gray-500">No conversations yet</p>
            </div>
          ) : (
            conversations.map((conv) => {
              const other = getOtherParticipant(conv);
              const isSelected = selected?._id === conv._id;
              return (
                <button
                  key={conv._id}
                  onClick={() => setSelected(conv)}
                  className={`w-full border-b border-white/5 p-4 text-left transition hover:bg-white/5 ${
                    isSelected ? "bg-violet-500/10" : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-200">
                      {other?.name || "User"}
                    </p>
                    {conv.unreadByAdmin > 0 && (
                      <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-500 px-1 text-[10px] font-bold text-white">
                        {conv.unreadByAdmin}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-gray-500 truncate">
                    {other?.email || ""}
                  </p>
                  {conv.lastMessage && (
                    <p className="mt-1 text-xs text-gray-600 truncate">
                      {conv.lastMessage.text}
                    </p>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Chat Panel */}
        <div className="flex-1">
          {selected ? (
            <AdminChatPanel
              key={selected._id}
              conversationId={selected._id}
              currentUserId={currentUserId}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <MessageSquare className="h-12 w-12 text-gray-700" />
              <p className="text-gray-500">Select a conversation to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
