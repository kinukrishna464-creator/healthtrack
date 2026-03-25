import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Brain, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLogMood } from "../../hooks/useQueries";

const MOODS = [
  { score: 1n, emoji: "😢", label: "Sad" },
  { score: 2n, emoji: "😟", label: "Anxious" },
  { score: 3n, emoji: "😐", label: "Neutral" },
  { score: 4n, emoji: "😊", label: "Happy" },
  { score: 5n, emoji: "😄", label: "Energetic" },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function LogMoodModal({ open, onClose }: Props) {
  const [selected, setSelected] = useState<bigint | null>(null);
  const [notes, setNotes] = useState("");
  const logMood = useLogMood();

  const handleSubmit = async () => {
    if (selected === null) {
      toast.error("Please select a mood.");
      return;
    }
    try {
      await logMood.mutateAsync({ score: selected, notes });
      toast.success("Mood logged! ✨");
      setSelected(null);
      setNotes("");
      onClose();
    } catch {
      toast.error("Failed to log mood.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-ocid="mood.dialog" className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple" /> Log Your Mood
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          <div>
            <Label className="text-sm font-medium mb-3 block">
              How are you feeling?
            </Label>
            <div className="flex gap-2">
              {MOODS.map((mood) => (
                <button
                  type="button"
                  key={String(mood.score)}
                  data-ocid={`mood.score_${mood.label.toLowerCase()}.button`}
                  onClick={() => setSelected(mood.score)}
                  className={`flex-1 flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                    selected === mood.score
                      ? "border-purple bg-purple-light scale-105"
                      : "border-border bg-card hover:border-purple/40 hover:bg-purple-light/50"
                  }`}
                >
                  <span className="text-2xl">{mood.emoji}</span>
                  <span className="text-xs font-medium text-foreground">
                    {mood.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mood-notes">Notes (optional)</Label>
            <Textarea
              id="mood-notes"
              data-ocid="mood.textarea"
              placeholder="What's on your mind?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="rounded-xl resize-none"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            data-ocid="mood.cancel_button"
            variant="outline"
            onClick={onClose}
            className="rounded-xl"
          >
            Cancel
          </Button>
          <Button
            data-ocid="mood.submit_button"
            onClick={handleSubmit}
            disabled={logMood.isPending || selected === null}
            className="bg-purple text-white hover:bg-purple/90 rounded-xl"
          >
            {logMood.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            Save Mood
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
