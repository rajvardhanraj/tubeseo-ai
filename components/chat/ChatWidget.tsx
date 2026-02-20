"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { MessageSquare } from "lucide-react";
import ChatDrawer from "./ChatDrawer";

export default function ChatWidget() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [unread, setUnread] = useState(0);

  const user = session?.user as
    | { id?: string; role?: string }
    | undefined;

  const isUser =
    status === "authenticated" && user?.role !== "admin" && user?.id;

  const fetchUnread = async () => {
    if (!isUser) return;
    try {
      const res = await fetch("/api/chat/unread");
      if (res.ok) {
        const data = await res.json();
        setUnread(data.unread);
      }
    } catch {
      // silent
    }
  };

  const ensureConversation = async () => {
    if (conversationId) return conversationId;
    try {
      const res = await fetch("/api/chat/conversations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
      if (res.ok || res.status === 200) {
        const data = await res.json();
        const id = data.conversation?._id;
        if (id) {
          setConversationId(id);
          return id;
        }
      }
    } catch {
      // silent
    }
    return null;
  };

  useEffect(() => {
    if (!isUser) return;
    fetchUnread();
    const interval = setInterval(fetchUnread, 5000);
    return () => clearInterval(interval);
  }, [isUser]);

  const handleOpen = async () => {
    const id = await ensureConversation();
    if (id) setOpen(true);
  };

  if (!isUser) return null;

  const currentUserId = user?.id || "";

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Drawer */}
      {open && conversationId && (
        <div className="w-80">
          <ChatDrawer
            conversationId={conversationId}
            currentUserId={currentUserId}
            onClose={() => setOpen(false)}
            onRead={() => setUnread(0)}
          />
        </div>
      )}

      {/* Toggle button */}
      <button
        onClick={open ? () => setOpen(false) : handleOpen}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/30 transition hover:scale-110 hover:opacity-90"
      >
        <MessageSquare className="h-6 w-6 text-white" />
        {unread > 0 && !open && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>
    </div>
  );
}
