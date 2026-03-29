"use client";

import { useState, useEffect } from "react";
import { getUserChannels } from "@/actions/messages";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Hash } from "lucide-react";
import Link from "next/link";

interface ChannelData {
  id: string;
  name: string | null;
  type: string;
  course: { title: string; code: string } | null;
  _count: { messages: number };
}

export default function MessagesPage() {
  const [channels, setChannels] = useState<ChannelData[]>([]);

  useEffect(() => {
    getUserChannels().then((c) => setChannels(c as ChannelData[]));
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="Messages" description="Your channels and conversations" />

      {channels.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-12 w-12" />}
          title="No channels"
          description="Enroll in a course to access its messaging channels."
        />
      ) : (
        <div className="space-y-2">
          {channels.map((channel) => (
            <Link key={channel.id} href={`/messages/${channel.id}`}>
              <Card className="hover:bg-accent/50 transition-colors">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <Hash className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{channel.name}</p>
                      {channel.course && (
                        <p className="text-xs text-muted-foreground">{channel.course.code}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{channel.type}</Badge>
                    <span className="text-xs text-muted-foreground">{channel._count.messages} msgs</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
