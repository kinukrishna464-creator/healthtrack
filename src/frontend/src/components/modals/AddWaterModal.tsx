import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Droplets, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLogWater } from "../../hooks/useQueries";

const QUICK_GLASSES = [1, 2, 3];

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function AddWaterModal({ open, onClose }: Props) {
  const [selected, setSelected] = useState<number>(1);
  const logWater = useLogWater();

  const handleLog = async () => {
    try {
      await logWater.mutateAsync(BigInt(selected));
      toast.success(`${selected} glass${selected > 1 ? "es" : ""} logged! 💧`);
      setSelected(1);
      onClose();
    } catch {
      toast.error("Failed to log water.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-ocid="water.dialog" className="max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Droplets className="w-5 h-5 text-blue-accent" /> Add Water Intake
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label className="text-sm font-medium mb-3 block">
              How many glasses?
            </Label>
            <div className="flex gap-3 justify-center">
              {QUICK_GLASSES.map((g) => (
                <button
                  type="button"
                  key={g}
                  data-ocid={`water.glasses_${g}.button`}
                  onClick={() => setSelected(g)}
                  className={`w-20 h-20 rounded-2xl border-2 flex flex-col items-center justify-center text-sm font-semibold transition-all ${
                    selected === g
                      ? "border-primary bg-primary/10 text-primary scale-105"
                      : "border-border bg-card text-foreground hover:bg-muted"
                  }`}
                >
                  <Droplets className="w-5 h-5 mb-1" />
                  {g} glass{g > 1 ? "es" : ""}
                </button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            data-ocid="water.cancel_button"
            variant="outline"
            onClick={onClose}
            className="rounded-xl"
          >
            Cancel
          </Button>
          <Button
            data-ocid="water.submit_button"
            onClick={handleLog}
            disabled={logWater.isPending}
            className="bg-primary text-white hover:bg-primary/90 rounded-xl"
          >
            {logWater.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            Log {selected} Glass{selected > 1 ? "es" : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
