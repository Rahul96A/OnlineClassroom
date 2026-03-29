import { auth } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) return null;

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      image: true,
      role: true,
      bio: true,
      phone: true,
      createdAt: true,
      _count: {
        select: {
          enrollments: true,
          taughtCourses: true,
          createdTests: true,
        },
      },
    },
  });

  if (!user) return null;

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" description="Your account information" />

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              {user.image && <AvatarImage src={user.image} />}
              <AvatarFallback className="text-lg">{getInitials(user.name || "U")}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-bold">{user.name}</h2>
              <p className="text-muted-foreground">{user.email}</p>
              <Badge className="mt-1">{user.role}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm">Courses</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {user.role === "TEACHER" ? user._count.taughtCourses : user._count.enrollments}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Tests Created</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{user._count.createdTests}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Member Since</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
