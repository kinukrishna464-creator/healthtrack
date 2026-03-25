import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateJournal } from "../../hooks/useQueries";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function NewJournalModal({ open, onClose }: Props) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const createJournal = useCreateJournal();

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error("Please enter a title.");
      return;
    }
    if (!content.trim()) {
      toast.error("Please write something in your entry.");
      return;
    }
    try {
      await createJournal.mutateAsync({
        title: title.trim(),
        content: content.trim(),
      });
      toast.success("Journal entry saved! 📝");
      setTitle("");
      setContent("");
      onClose();
    } catch {
      toast.error("Failed to save entry.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        data-ocid="journal.dialog"
        className="max-w-lg rounded-2xl"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-orange" /> New Journal Entry
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="journal-title">Title</Label>
            <Input
              id="journal-title"
              data-ocid="journal.input"
              placeholder="Give your entry a title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="journal-content">Entry</Label>
            <Textarea
              id="journal-content"
              data-ocid="journal.textarea"
              placeholder="What's on your mind today? How are you feeling?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="rounded-xl resize-none"
              rows={6}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            data-ocid="journal.cancel_button"
            variant="outline"
            onClick={onClose}
            className="rounded-xl"
          >
            Cancel
          </Button>
          <Button
            data-ocid="journal.submit_button"
            onClick={handleSubmit}
            disabled={
              createJournal.isPending || !title.trim() || !content.trim()
            }
            className="bg-primary text-white hover:bg-primary/90 rounded-xl"
          >
            {createJournal.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            Save Entry
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
