import { auth } from "@/lib/auth";
import { getClassroomSessions } from "@/actions/sessions";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Monitor, Plus } from "lucide-react";
import Link from "next/link";
import { formatDateTime } from "@/lib/utils";

export default async function ClassroomPage() {
  const session = await auth();
  const isTeacher = session?.user?.role === "TEACHER" || session?.user?.role === "ADMIN";
  const sessions = await getClassroomSessions();

  const statusColors: Record<string, "default" | "secondary" | "outline"> = {
    SCHEDULED: "secondary",
    LIVE: "default",
    ENDED: "outline",
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Virtual Classroom" description="Live classroom sessions">
        {isTeacher && (
          <Link href="/sessions/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Session
            </Button>
          </Link>
        )}
      </PageHeader>

      {sessions.length === 0 ? (
        <EmptyState
          icon={<Monitor className="h-12 w-12" />}
          title="No classroom sessions"
          description="No sessions scheduled."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sessions.map((s) => (
            <Link key={s.id} href={`/classroom/${s.id}`}>
              <Card className="hover:bg-accent/50 transition-colors h-full">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant={statusColors[s.status]}>{s.status}</Badge>
                    <span className="text-xs text-muted-foreground">{s.course.code}</span>
                  </div>
                  <CardTitle className="mt-2 text-lg">{s.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{formatDateTime(s.scheduledAt)}</p>
                  <p className="text-xs text-muted-foreground mt-1">{s._count.participants} participants</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
