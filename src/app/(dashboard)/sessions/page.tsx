import { getAcademicSessions } from "@/actions/sessions";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Plus, Copy } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

// Render per request: this page queries the database and reads no cookies or
// headers, so Next.js would otherwise prerender it at build time, when
// DATABASE_URL is not available.
export const dynamic = "force-dynamic";

export default async function SessionsPage() {
  const sessions = await getAcademicSessions();

  return (
    <div className="space-y-6">
      <PageHeader title="Academic Sessions" description="Manage semesters and academic periods">
        <div className="flex gap-2">
          <Link href="/sessions/templates">
            <Button variant="outline">
              <Copy className="mr-2 h-4 w-4" />
              Templates
            </Button>
          </Link>
          <Link href="/sessions/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Session
            </Button>
          </Link>
        </div>
      </PageHeader>

      {sessions.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-12 w-12" />}
          title="No academic sessions"
          description="Create your first academic session or template."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sessions.map((s) => (
            <Link key={s.id} href={`/sessions/${s.id}`}>
              <Card className="hover:bg-accent/50 transition-colors h-full">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    {s.isTemplate && <Badge variant="outline">Template</Badge>}
                    {s.isActive && <Badge>Active</Badge>}
                  </div>
                  <CardTitle className="mt-2">{s.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(s.startDate)} - {formatDate(s.endDate)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{s._count.courses} courses</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
