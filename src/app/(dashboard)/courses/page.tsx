import { auth } from "@/lib/auth";
import { getCourses, getPublishedCourses } from "@/actions/courses";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Plus, Users } from "lucide-react";
import Link from "next/link";

export const revalidate = 3600;

export default async function CoursesPage() {
  const session = await auth();
  const isTeacher = session?.user?.role === "TEACHER" || session?.user?.role === "ADMIN";
  const courses = isTeacher ? await getCourses() : await getPublishedCourses();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Courses"
        description={isTeacher ? "Manage your courses" : "Browse and enroll in courses"}
      >
        {isTeacher && (
          <Link href="/courses/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Course
            </Button>
          </Link>
        )}
      </PageHeader>

      {courses.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-12 w-12" />}
          title={isTeacher ? "No courses yet" : "No courses available"}
          description={isTeacher ? "Create your first course to get started." : "Check back later for available courses."}
          action={
            isTeacher ? (
              <Link href="/courses/new">
                <Button>Create Course</Button>
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Link key={course.id} href={`/courses/${course.id}`}>
              <Card className="hover:bg-accent/50 transition-colors h-full">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{course.code}</Badge>
                    {!course.isPublished && <Badge variant="secondary">Draft</Badge>}
                  </div>
                  <CardTitle className="mt-2">{course.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {course.description || "No description"}
                  </p>
                  <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {course._count.enrollments} students
                    </span>
                    {"academicSession" in course && course.academicSession && (
                      <span>{course.academicSession.name}</span>
                    )}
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
