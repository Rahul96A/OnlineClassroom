"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createCourse } from "@/actions/courses";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

export default function NewCoursePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    const result = await createCourse(formData);
    if (result.error) {
      toast.error(result.error);
      setLoading(false);
    } else {
      toast.success("Course created successfully");
      router.push(`/courses/${result.courseId}`);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Create Course" description="Set up a new course for your students" />
      <Card>
        <CardContent className="pt-6">
          <form action={handleSubmit} className="space-y-4 max-w-2xl">
            <div className="space-y-2">
              <Label htmlFor="code">Course Code</Label>
              <Input id="code" name="code" placeholder="CS101" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Course Title</Label>
              <Input id="title" name="title" placeholder="Introduction to Computer Science" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" placeholder="Course description..." rows={4} />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Course"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
