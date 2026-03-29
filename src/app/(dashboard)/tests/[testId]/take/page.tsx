"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { generateTestForStudent, submitAnswer, submitTest, getTestRemainingTime } from "@/actions/test-engine";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCountdown } from "@/hooks/use-countdown";
import { toast } from "sonner";
import { Clock, ChevronLeft, ChevronRight, Flag, Send } from "lucide-react";

export default function TakeTestPage() {
  const params = useParams();
  const router = useRouter();
  const testId = params.testId as string;

  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const { display, isExpired } = useCountdown(expiresAt);

  const startTest = useCallback(async () => {
    const result = await generateTestForStudent(testId);
    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }
    if (result.attemptId) {
      setAttemptId(result.attemptId);
      setExpiresAt(new Date(Date.now() + (result.remainingSeconds ?? 0) * 1000));
    }
    setLoading(false);
  }, [testId]);

  useEffect(() => {
    startTest();
  }, [startTest]);

  useEffect(() => {
    if (isExpired && attemptId) {
      handleSubmit();
    }
  }, [isExpired]);

  async function handleSubmit() {
    if (!attemptId || submitting) return;
    setSubmitting(true);
    const result = await submitTest(attemptId);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(`Test submitted! Score: ${result.score}`);
      router.push(`/tests/${testId}`);
    }
    setSubmitting(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-muted-foreground">Loading test...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <p className="text-destructive">{error}</p>
        <Button variant="outline" onClick={() => router.push(`/tests/${testId}`)}>
          Back to Test
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between sticky top-0 bg-background z-10 py-2 border-b">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4" />
          <span className="font-mono text-lg font-bold">{display}</span>
        </div>
        <Button onClick={handleSubmit} disabled={submitting} variant="destructive">
          <Send className="mr-2 h-4 w-4" />
          {submitting ? "Submitting..." : "Submit Test"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Question {currentQuestion + 1}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Questions are loaded from your attempt. Answer and navigate using the buttons below.
          </p>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
          disabled={currentQuestion === 0}
        >
          <ChevronLeft className="mr-1 h-4 w-4" />
          Previous
        </Button>
        <Button
          variant="outline"
          onClick={() => setCurrentQuestion(currentQuestion + 1)}
        >
          Next
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
