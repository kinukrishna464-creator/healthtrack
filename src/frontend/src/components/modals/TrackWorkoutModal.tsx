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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dumbbell, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLogWorkout } from "../../hooks/useQueries";

const WORKOUT_TYPES = [
  "Running",
  "Gym",
  "Yoga",
  "Cycling",
  "Swimming",
  "Walking",
  "HIIT",
  "Other",
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function TrackWorkoutModal({ open, onClose }: Props) {
  const [workoutType, setWorkoutType] = useState("");
  const [duration, setDuration] = useState("");
  const logWorkout = useLogWorkout();

  const handleSubmit = async () => {
    if (!workoutType) {
      toast.error("Please select a workout type.");
      return;
    }
    const dur = Number.parseInt(duration);
    if (!dur || dur <= 0) {
      toast.error("Please enter a valid duration.");
      return;
    }
    try {
      await logWorkout.mutateAsync({
        workoutType,
        durationMinutes: BigInt(dur),
      });
      toast.success("Workout logged! 💪");
      setWorkoutType("");
      setDuration("");
      onClose();
    } catch {
      toast.error("Failed to log workout.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        data-ocid="workout.dialog"
        className="max-w-md rounded-2xl"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-teal" /> Track Workout
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Workout Type</Label>
            <Select value={workoutType} onValueChange={setWorkoutType}>
              <SelectTrigger data-ocid="workout.select" className="rounded-xl">
                <SelectValue placeholder="Select workout type..." />
              </SelectTrigger>
              <SelectContent>
                {WORKOUT_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="duration">Duration (minutes)</Label>
            <Input
              id="duration"
              data-ocid="workout.duration_input"
              type="number"
              min="1"
              placeholder="e.g. 30"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="rounded-xl"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            data-ocid="workout.cancel_button"
            variant="outline"
            onClick={onClose}
            className="rounded-xl"
          >
            Cancel
          </Button>
          <Button
            data-ocid="workout.submit_button"
            onClick={handleSubmit}
            disabled={logWorkout.isPending}
            className="bg-teal text-white hover:bg-teal/90 rounded-xl"
          >
            {logWorkout.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            Log Workout
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
