import { auth } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, BookOpen, ClipboardCheck, GraduationCap } from "lucide-react";

export default async function AdminPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/dashboard");

  const [userCount, courseCount, testCount, sessionCount] = await Promise.all([
    db.user.count(),
    db.course.count(),
    db.test.count(),
    db.academicSession.count(),
  ]);

  const stats = [
    { title: "Total Users", value: userCount, icon: Users },
    { title: "Total Courses", value: courseCount, icon: BookOpen },
    { title: "Total Tests", value: testCount, icon: ClipboardCheck },
    { title: "Academic Sessions", value: sessionCount, icon: GraduationCap },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Admin Dashboard" description="Platform administration" />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
