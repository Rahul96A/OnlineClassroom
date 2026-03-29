import { auth } from "@/lib/auth";
import { getTests } from "@/actions/tests";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardCheck, Plus } from "lucide-react";
import Link from "next/link";

export default async function TestsPage() {
  const session = await auth();
  const isTeacher = session?.user?.role === "TEACHER" || session?.user?.role === "ADMIN";
  const tests = await getTests();

  const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    DRAFT: "secondary",
    PUBLISHED: "default",
    ACTIVE: "default",
    CLOSED: "outline",
    ARCHIVED: "outline",
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tests"
        description={isTeacher ? "Create and manage examinations" : "View your tests and results"}
      >
        {isTeacher && (
          <Link href="/tests/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Test
            </Button>
          </Link>
        )}
      </PageHeader>

      {tests.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="h-12 w-12" />}
          title="No tests yet"
          description={isTeacher ? "Create your first test to get started." : "No tests available at the moment."}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tests.map((test) => (
            <Link key={test.id} href={`/tests/${test.id}`}>
              <Card className="hover:bg-accent/50 transition-colors h-full">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant={statusColors[test.status]}>{test.status}</Badge>
                    <span className="text-xs text-muted-foreground">{test.course.code}</span>
                  </div>
                  <CardTitle className="mt-2 text-lg">{test.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{test.course.title}</p>
                  <div className="mt-2 text-xs text-muted-foreground">
                    {test._count.questions} questions
                    {"attempts" in test._count && ` • ${test._count.attempts} attempts`}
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
