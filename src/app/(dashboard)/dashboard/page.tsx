import { auth } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, ClipboardCheck, Monitor, Calendar, MessageSquare } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();
  const user = session?.user;

  if (!user) return null;

  const isTeacher = user.role === "TEACHER" || user.role === "ADMIN";

  const [courseCount, testCount, upcomingSessions, recentMessages] = await Promise.all([
    isTeacher
      ? db.course.count({ where: { teacherId: user.id } })
      : db.enrollment.count({ where: { userId: user.id, status: "ACTIVE" } }),
    isTeacher
      ? db.test.count({ where: { creatorId: user.id } })
      : db.testAttempt.count({ where: { studentId: user.id } }),
    db.classroomSession.count({
      where: {
        status: "SCHEDULED",
        scheduledAt: { gte: new Date() },
        course: isTeacher
          ? { teacherId: user.id }
          : { enrollments: { some: { userId: user.id } } },
      },
    }),
    db.message.count({
      where: {
        channel: {
          members: { some: { userId: user.id } },
        },
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    }),
  ]);

  const stats = [
    {
      title: isTeacher ? "My Courses" : "Enrolled Courses",
      value: courseCount,
      icon: BookOpen,
      href: "/courses",
    },
    {
      title: isTeacher ? "Tests Created" : "Tests Taken",
      value: testCount,
      icon: ClipboardCheck,
      href: "/tests",
    },
    {
      title: "Upcoming Sessions",
      value: upcomingSessions,
      icon: Monitor,
      href: "/classroom",
    },
    {
      title: "Messages (24h)",
      value: recentMessages,
      icon: MessageSquare,
      href: "/messages",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, {user.name?.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground">
          Here&apos;s an overview of your {isTeacher ? "teaching" : "learning"} activity.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.title} href={stat.href}>
            <Card className="hover:bg-accent/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {isTeacher ? (
              <>
                <Link href="/courses/new" className="block rounded-md border p-3 hover:bg-accent/50 transition-colors">
                  Create a new course
                </Link>
                <Link href="/tests/new" className="block rounded-md border p-3 hover:bg-accent/50 transition-colors">
                  Create a new test
                </Link>
                <Link href="/sessions/new" className="block rounded-md border p-3 hover:bg-accent/50 transition-colors">
                  Schedule a classroom session
                </Link>
              </>
            ) : (
              <>
                <Link href="/courses" className="block rounded-md border p-3 hover:bg-accent/50 transition-colors">
                  Browse courses
                </Link>
                <Link href="/tests" className="block rounded-md border p-3 hover:bg-accent/50 transition-colors">
                  View upcoming tests
                </Link>
                <Link href="/planner" className="block rounded-md border p-3 hover:bg-accent/50 transition-colors">
                  Check your schedule
                </Link>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Your recent activity will appear here as you use the platform.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
