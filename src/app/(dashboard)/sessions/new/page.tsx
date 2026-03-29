"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createAcademicSession } from "@/actions/sessions";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

export default function NewSessionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    const result = await createAcademicSession(formData);
    if (result.error) {
      toast.error(result.error);
      setLoading(false);
    } else {
      toast.success("Academic session created!");
      router.push("/sessions");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="New Academic Session" description="Create a new semester or academic period" />
      <Card>
        <CardContent className="pt-6">
          <form action={handleSubmit} className="space-y-4 max-w-2xl">
            <div className="space-y-2">
              <Label htmlFor="name">Session Name</Label>
              <Input id="name" name="name" placeholder="Fall 2026" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" placeholder="Description..." rows={3} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input id="startDate" name="startDate" type="date" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input id="endDate" name="endDate" type="date" required />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isTemplate" name="isTemplate" value="true" className="rounded" />
              <Label htmlFor="isTemplate">Save as reusable template</Label>
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Session"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
