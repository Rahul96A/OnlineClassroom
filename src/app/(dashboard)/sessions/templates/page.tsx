"use client";

import { useState, useEffect } from "react";
import { getTemplates, cloneAcademicSession } from "@/actions/sessions";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Copy, FileStack } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

interface TemplateData {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  _count: { courses: number };
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<TemplateData[]>([]);
  const [cloneTarget, setCloneTarget] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getTemplates().then((t) => setTemplates(t as unknown as TemplateData[]));
  }, []);

  async function handleClone() {
    if (!cloneTarget) return;
    setLoading(true);
    const result = await cloneAcademicSession(cloneTarget, newName, startDate, endDate);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Session cloned from template!");
      setCloneTarget(null);
    }
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Session Templates" description="Clone templates to quickly set up new semesters" />

      {templates.length === 0 ? (
        <EmptyState
          icon={<FileStack className="h-12 w-12" />}
          title="No templates"
          description="Create a session and mark it as a template to enable cloning."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => (
            <Card key={t.id}>
              <CardHeader>
                <CardTitle>{t.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {formatDate(t.startDate)} - {formatDate(t.endDate)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">{t._count.courses} courses</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => { setCloneTarget(t.id); setNewName(`${t.name} (Copy)`); }}
                >
                  <Copy className="mr-2 h-3 w-3" />
                  Clone
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!cloneTarget} onOpenChange={() => setCloneTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clone Template</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>New Session Name</Label>
              <Input value={newName} onChange={(e) => setNewName(e.target.value)} />
            </div>
            <div className="grid gap-4 grid-cols-2">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCloneTarget(null)}>Cancel</Button>
            <Button onClick={handleClone} disabled={loading || !newName || !startDate || !endDate}>
              {loading ? "Cloning..." : "Clone Session"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
