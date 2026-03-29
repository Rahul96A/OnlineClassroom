"use client";

import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, MessageSquare, Presentation } from "lucide-react";

export default function ClassroomSessionPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Live Classroom</h1>
          <p className="text-sm text-muted-foreground">Session: {sessionId.slice(0, 8)}...</p>
        </div>
        <Badge>LIVE</Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {/* Whiteboard area */}
        <div className="lg:col-span-3">
          <Card className="min-h-[500px]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Presentation className="h-5 w-5" />
                Whiteboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center h-[400px] rounded-md border-2 border-dashed text-muted-foreground">
                <p>Excalidraw whiteboard loads here (requires @excalidraw/excalidraw package)</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4" />
                Participants
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Participants will appear here when connected via Socket.io.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageSquare className="h-4 w-4" />
                Chat
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px] flex items-center justify-center text-sm text-muted-foreground">
                Real-time chat via Socket.io
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
