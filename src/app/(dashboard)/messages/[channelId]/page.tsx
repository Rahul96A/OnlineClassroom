"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { getMessages, sendMessage } from "@/actions/messages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useSocket } from "@/providers/socket-provider";
import { Send } from "lucide-react";
import { toast } from "sonner";

interface MessageData {
  id: string;
  content: string;
  sender: { id: string; name: string | null; image: string | null };
  createdAt: string;
  _count?: { replies: number };
}

export default function ChannelPage() {
  const params = useParams();
  const channelId = params.channelId as string;
  const { socket } = useSocket();
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getMessages(channelId).then((data) => {
      setMessages(data.messages as unknown as MessageData[]);
    });
  }, [channelId]);

  useEffect(() => {
    if (!socket) return;
    socket.emit("channel:join", { channelId });

    socket.on("message:new", (data) => {
      if (data.channelId === channelId) {
        setMessages((prev) => [...prev, {
          id: data.id,
          content: data.content,
          sender: { id: data.senderId, name: data.senderName, image: data.senderImage || null },
          createdAt: data.createdAt,
        }]);
      }
    });

    return () => {
      socket.emit("channel:leave", { channelId });
      socket.off("message:new");
    };
  }, [socket, channelId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    if (!input.trim()) return;
    setSending(true);
    const result = await sendMessage(channelId, input.trim());
    if (result.error) {
      toast.error(result.error);
    } else {
      setInput("");
    }
    setSending(false);
  }

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)]">
      <div className="flex-1 overflow-y-auto space-y-3 p-4">
        {messages.map((msg) => (
          <div key={msg.id} className="flex gap-3">
            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium shrink-0">
              {msg.sender.name?.[0] || "?"}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{msg.sender.name}</span>
                <span className="text-xs text-muted-foreground">
                  {new Date(msg.createdAt).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-sm">{msg.content}</p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="border-t p-4">
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            disabled={sending}
          />
          <Button type="submit" size="icon" disabled={sending || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
