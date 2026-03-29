"use client";

import { useState } from "react";
import { publishCourse } from "@/actions/courses";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function PublishButton({ courseId }: { courseId: string }) {
  const [loading, setLoading] = useState(false);

  async function handlePublish() {
    setLoading(true);
    const result = await publishCourse(courseId);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Course published!");
    }
    setLoading(false);
  }

  return (
    <Button onClick={handlePublish} disabled={loading} variant="outline">
      {loading ? "Publishing..." : "Publish Course"}
    </Button>
  );
}
