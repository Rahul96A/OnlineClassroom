import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getTestById } from "@/actions/tests";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { parseTestRules } from "@/lib/test-engine/rules";
import Link from "next/link";
import { Clock, FileQuestion, Users } from "lucide-react";

export default async function TestDetailPage({ params }: { params: Promise<{ testId: string }> }) {
  const { testId } = await params;
  const session = await auth();
  const test = await getTestById(testId);

  if (!test) notFound();

  const isTeacher = session?.user?.id === test.course.teacherId || session?.user?.role === "ADMIN";
  const rules = parseTestRules(test.rules);

  return (
    <div className="space-y-6">
      <PageHeader title={test.title} description={test.course.code}>
        <div className="flex items-center gap-2">
          <Badge>{test.status}</Badge>
          {isTeacher && (
            <Link href={`/tests/${test.id}/questions`}>
              <Button variant="outline">Manage Questions</Button>
            </Link>
          )}
          {!isTeacher && (test.status === "PUBLISHED" || test.status === "ACTIVE") && (
            <Link href={`/tests/${test.id}/take`}>
              <Button>Take Test</Button>
            </Link>
          )}
        </div>
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Questions</CardTitle>
            <FileQuestion className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{test.questions.length}</div>
            <p className="text-xs text-muted-foreground">{test.totalPoints} total points</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Time Limit</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rules.timeLimit} min</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Attempts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{test._count.attempts}</div>
            <p className="text-xs text-muted-foreground">Max {rules.maxAttempts} per student</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Test Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 text-sm">
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Shuffle Questions</span>
              <span>{rules.shuffleQuestions ? "Yes" : "No"}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Shuffle Options</span>
              <span>{rules.shuffleOptions ? "Yes" : "No"}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Allow Backtrack</span>
              <span>{rules.allowBacktrack ? "Yes" : "No"}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Passing Score</span>
              <span>{rules.passingScore}%</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Show Results</span>
              <span className="capitalize">{rules.showResults.replace("_", " ")}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">Tab Switch Limit</span>
              <span>{rules.proctoring.tabSwitchLimit}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {test.description && (
        <Card>
          <CardHeader>
            <CardTitle>Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{test.description}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
