import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getCourseById } from "@/actions/courses";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, FileText, ClipboardCheck } from "lucide-react";
import { EnrollButton } from "@/components/courses/enroll-button";
import { PublishButton } from "@/components/courses/publish-button";

export default async function CourseDetailPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const session = await auth();
  const course = await getCourseById(courseId);

  if (!course) notFound();

  const isTeacher = session?.user?.id === course.teacherId || session?.user?.role === "ADMIN";
  const isEnrolled = course.enrollments.some((e) => e.userId === session?.user?.id);

  return (
    <div className="space-y-6">
      <PageHeader title={course.title} description={course.code}>
        <div className="flex items-center gap-2">
          {!course.isPublished && isTeacher && <PublishButton courseId={course.id} />}
          {!isTeacher && !isEnrolled && course.isPublished && <EnrollButton courseId={course.id} />}
          {isEnrolled && <Badge>Enrolled</Badge>}
        </div>
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{course._count.enrollments}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Tests</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{course._count.tests}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Materials</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{course._count.documents}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="about">
        <TabsList>
          <TabsTrigger value="about">About</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="materials">Materials</TabsTrigger>
        </TabsList>
        <TabsContent value="about">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold">Description</h3>
                  <p className="text-muted-foreground mt-1">{course.description || "No description provided."}</p>
                </div>
                <div>
                  <h3 className="font-semibold">Instructor</h3>
                  <p className="text-muted-foreground mt-1">{course.teacher.name}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="students">
          <Card>
            <CardContent className="pt-6">
              {course.enrollments.length === 0 ? (
                <p className="text-muted-foreground">No students enrolled yet.</p>
              ) : (
                <div className="space-y-2">
                  {course.enrollments.map((enrollment) => (
                    <div key={enrollment.id} className="flex items-center gap-3 rounded-md border p-3">
                      <div>
                        <p className="font-medium">{enrollment.user.name}</p>
                        <p className="text-sm text-muted-foreground">{enrollment.user.email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="materials">
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground">Document management coming soon.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
