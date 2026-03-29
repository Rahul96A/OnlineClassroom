"use client";

import { useState } from "react";
import { enrollInCourse } from "@/actions/courses";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function EnrollButton({ courseId }: { courseId: string }) {
  const [loading, setLoading] = useState(false);

  async function handleEnroll() {
    setLoading(true);
    const result = await enrollInCourse(courseId);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Enrolled successfully!");
    }
    setLoading(false);
  }

  return (
    <Button onClick={handleEnroll} disabled={loading}>
      {loading ? "Enrolling..." : "Enroll"}
    </Button>
  );
}
