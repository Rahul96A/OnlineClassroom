"use client";

import { useState, useEffect } from "react";
import { getQuestionBanks, createQuestionBank } from "@/actions/tests";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { FolderOpen, Plus } from "lucide-react";
import { toast } from "sonner";

export default function QuestionBankPage() {
  const [banks, setBanks] = useState<{ id: string; name: string; description: string | null; _count: { questions: number } }[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getQuestionBanks().then(setBanks);
  }, []);

  async function handleCreate() {
    setLoading(true);
    const result = await createQuestionBank(name, description);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Question bank created!");
      setShowCreate(false);
      setName("");
      setDescription("");
      getQuestionBanks().then(setBanks);
    }
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Question Bank" description="Manage your question pools">
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Bank
        </Button>
      </PageHeader>

      {banks.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-12 w-12" />}
          title="No question banks"
          description="Create a question bank to start adding questions."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {banks.map((bank) => (
            <Card key={bank.id} className="hover:bg-accent/50 transition-colors">
              <CardHeader>
                <CardTitle>{bank.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{bank.description || "No description"}</p>
                <p className="mt-2 text-xs text-muted-foreground">{bank._count.questions} questions</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Question Bank</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. CS101 Midterm Pool" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={loading || !name}>
              {loading ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
