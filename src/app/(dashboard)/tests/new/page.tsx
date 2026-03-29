"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createTest } from "@/actions/tests";
import { getCourses } from "@/actions/courses";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { DEFAULT_TEST_RULES } from "@/types/test";
import { toast } from "sonner";

export default function NewTestPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState<{ id: string; title: string; code: string }[]>([]);
  const [timeLimit, setTimeLimit] = useState(60);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);

  useEffect(() => {
    getCourses().then((c) => setCourses(c.map((course) => ({ id: course.id, title: course.title, code: course.code }))));
  }, []);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    const rules = {
      ...DEFAULT_TEST_RULES,
      timeLimit,
      shuffleQuestions,
    };
    formData.set("rules", JSON.stringify(rules));
    const result = await createTest(formData);
    if (result.error) {
      toast.error(result.error);
      setLoading(false);
    } else {
      toast.success("Test created!");
      router.push(`/tests/${result.testId}`);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Create Test" description="Set up a new examination" />
      <Card>
        <CardContent className="pt-6">
          <form action={handleSubmit} className="space-y-4 max-w-2xl">
            <div className="space-y-2">
              <Label htmlFor="courseId">Course</Label>
              <Select id="courseId" name="courseId" required>
                <option value="">Select a course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.code} - {c.title}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Test Title</Label>
              <Input id="title" name="title" placeholder="Midterm Exam" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" placeholder="Test description..." rows={3} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="timeLimit">Time Limit (minutes)</Label>
                <Input
                  id="timeLimit"
                  type="number"
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(parseInt(e.target.value) || 60)}
                  min={1}
                />
              </div>
              <div className="space-y-2">
                <Label>Shuffle Questions</Label>
                <Select value={shuffleQuestions ? "yes" : "no"} onChange={(e) => setShuffleQuestions(e.target.value === "yes")}>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </Select>
              </div>
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Test"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
